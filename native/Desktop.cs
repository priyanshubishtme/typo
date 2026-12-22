using System;
using System.Drawing;
using System.Diagnostics;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

class Desktop : Form {
    const string Host = "veyra.example";
    const string Origin = "https://" + Host;
    static string Local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    static string Programs = Environment.GetFolderPath(Environment.SpecialFolder.System);
    readonly WebView2 view = new WebView2();
    readonly bool diagnostic;
    readonly string profile;
    readonly bool creator;

    [STAThread]
    static void Main(string[] args) {
        Application.EnableVisualStyles();
        Application.Run(new Desktop(Array.IndexOf(args, "--verify") >= 0, Array.IndexOf(args, "--creator") >= 0));
    }
    Desktop(bool test, bool owner) {
        diagnostic = test;
        creator = owner;
        profile = test ? Path.Combine(Path.GetTempPath(), "VeyraCheck-" + Guid.NewGuid().ToString("N"))
                       : Path.Combine(Local, "Typo-Veyra", "DesktopProfile");
        Text = "Veyra   •   Beta";
        Size = new Size(1370, 860);
        MinimumSize = new Size(800, 560);
        StartPosition = FormStartPosition.CenterScreen;
        if (test) { ShowInTaskbar = false; Opacity = 0; }
        var bar = new MenuStrip();
        bar.Items.Add("Veyra", null, (s,e) => Go("/studio/index.html"));
        bar.Items.Add("Typo", null, (s,e) => Go("/index.html#home"));
        var native = new ToolStripMenuItem("Native apps");
        native.DropDownItems.Add("Notepad", null, (s,e) => Launch(Path.Combine(Programs,"notepad.exe")));
        native.DropDownItems.Add("Calculator", null, (s,e) => Launch(Path.Combine(Programs,"calc.exe")));
        native.DropDownItems.Add("Choose a Windows program…", null, Choose);
        native.DropDownItems.Add("Linux terminal (WSL)…", null, Linux);
        bar.Items.Add(native);
        bar.Items.Add("Full screen", null, (s,e) => {
            bool full = FormBorderStyle == FormBorderStyle.None;
            FormBorderStyle = full ? FormBorderStyle.Sizable : FormBorderStyle.None;
            WindowState = full ? FormWindowState.Normal : FormWindowState.Maximized;
        });
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Controls.Add(bar);
        MainMenuStrip = bar;
        bar.Enabled = false;
        Shown += async (s,e) => {
            try {
                var env = await CoreWebView2Environment.CreateAsync(null, profile);
                await view.EnsureCoreWebView2Async(env);
                var web = view.CoreWebView2;
                web.Settings.AreHostObjectsAllowed = false;
                web.Settings.IsWebMessageEnabled = false;
                web.Settings.AreDevToolsEnabled = false;
                web.SetVirtualHostNameToFolderMapping(Host, Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"site"),
                    CoreWebView2HostResourceAccessKind.DenyCors);
                web.NavigationStarting += (sender, nav) => {
                    var uri = new Uri(nav.Uri);
                    if (uri.GetLeftPart(UriPartial.Authority) != Origin) { nav.Cancel = true; return; }
                    if (uri.AbsolutePath.EndsWith("/")) {
                        nav.Cancel = true;
                        BeginInvoke((Action)(() => Go(uri.AbsolutePath + "index.html" + uri.Query + uri.Fragment)));
                    }
                };
                web.NewWindowRequested += (sender, request) => {
                    request.Handled = true;
                    Uri uri;
                    if (request.IsUserInitiated && Uri.TryCreate(request.Uri, UriKind.Absolute, out uri)
                        && uri.Scheme == "https" && uri.Host != Host && uri.UserInfo.Length == 0) {
                        try { Process.Start(uri.AbsoluteUri); } catch { MessageBox.Show("Open the study link in your browser."); }
                    }
                };
                web.PermissionRequested += (sender, req) => req.State = CoreWebView2PermissionState.Deny;
                bar.Enabled = true;
                Go("/studio/index.html" + (creator && !test ? OwnerKey() : ""));
                if (test) await Verify();
            } catch (Exception ex) {
                if(test) { Console.WriteLine(ex.GetType().Name); Environment.ExitCode = 9; }
                else MessageBox.Show("Check your Microsoft Edge WebView2 installation.\n" + ex.Message, "Veyra");
                Close();
            }
        };
    }
    void Go(string path) { view.CoreWebView2.Navigate(Origin + path); }
    static string OwnerKey() {
        var file = Path.Combine(Local,"Typo-Veyra","Open Veyra.html");
        return File.Exists(file) ? Regex.Match(File.ReadAllText(file), @"#01\.[A-Za-z0-9_-]{43}").Value : "";
    }
    async Task Expect(string expression, int stage) {
        Environment.ExitCode = stage;
        for (int n=0; n<100; ++n) {
            await Task.Delay(160);
            if (await view.ExecuteScriptAsync("!!(" + expression + ")") == "true") return;
        }
        throw new TimeoutException();
    }
    async Task Verify() {
        // Exercise the packaged files in a fresh profile, without logging invitation material.
        await Expect("document.querySelector('#invite') && crypto.subtle", 1);
        string key = OwnerKey();
        if (key != "") {
            Go("/studio/index.html?check" + key);
            await Expect("document.querySelector('.boot h1') && document.querySelector('.boot p').textContent.includes('90 commands') && !location.hash", 2);
            await view.ExecuteScriptAsync("document.querySelector('#dock [aria-label=Calculator]').click()");
            await Expect("document.querySelector('.focused .mini button')", 5);
        }
        Go("/index.html#home");
        await Expect("document.querySelector('.studioLink')", 3);
        await view.ExecuteScriptAsync("document.querySelector('.studioLink').click()");
        await Expect("document.querySelector('#invite,.guestDesk')", 4);
        Environment.ExitCode = 0;
        Close();
    }
    void Launch(string file) {
        try { Process.Start(new ProcessStartInfo(file) {UseShellExecute = false}); }
        catch (Exception e) { MessageBox.Show(this, e.Message, "Cannot start program"); }
    }
    void Choose(object s, EventArgs e) {
        using (var dlg = new OpenFileDialog { Filter="Windows programs (*.exe)|*.exe", Title="Select a trusted local program" }) {
            if (dlg.ShowDialog(this) != DialogResult.OK) return;
            if (!String.Equals(Path.GetExtension(dlg.FileName), ".exe", StringComparison.OrdinalIgnoreCase)
                || new Uri(dlg.FileName).IsUnc || new DriveInfo(Path.GetPathRoot(dlg.FileName)).DriveType != DriveType.Fixed) {
                MessageBox.Show(this, "Choose an installed program on a local drive."); return;
            }
            if (MessageBox.Show(this, dlg.FileName + "\nThis program will run on Windows outside Veyra. Only open programs you trust.",
                "Open program?", MessageBoxButtons.OKCancel, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) == DialogResult.OK)
                Launch(dlg.FileName);
        }
    }
    void Linux(object s, EventArgs e) {
        string file = Path.Combine(Programs,"wsl.exe");
        using (var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Lxss")) {
            if (!File.Exists(file) || key == null || key.GetValue("DefaultDistribution") == null) {
                MessageBox.Show(this, "No default WSL distribution found. Linux GUI programs require WSL 2 and WSLg. See learn.microsoft.com/windows/wsl/install. No system settings have changed.");
                return;
            }
        }
        Launch(file);
    }
}
