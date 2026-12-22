using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

class Setup {
    static string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    static void Shortcut(string name, string target, string args) {
        var programs = Environment.GetFolderPath(Environment.SpecialFolder.Programs);
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic link = shell.CreateShortcut(Path.Combine(programs,name+".lnk"));
        link.TargetPath = target;
        link.Arguments = args;
        link.WorkingDirectory = Path.GetDirectoryName(target);
        link.Save();
    }
    [STAThread]
    static int Main(string[] args) {
        bool quiet = Array.IndexOf(args, "--quiet") >= 0;
        try {
            Application.EnableVisualStyles();
            var build = Assembly.GetExecutingAssembly();
            var version = build.ManifestModule.ModuleVersionId.ToString("N").Substring(0,12);
            var dest = Path.Combine(local,"Programs","Veyra",version);
            if (!quiet && MessageBox.Show("Install Veyra Beta and Typo for your Windows account?\n\n" + dest +
                "\n\nRequires Microsoft Edge WebView2. Adds Start menu shortcuts. No administrator rights needed.",
                "Veyra Beta",MessageBoxButtons.OKCancel) != DialogResult.OK) return 0;
            if (!File.Exists(Path.Combine(dest,"installed.txt"))) {
                var fresh = dest + "-" + Guid.NewGuid().ToString("N");
                Directory.CreateDirectory(fresh);
                using (var stream = build.GetManifestResourceStream("payload.zip"))
                using (var archive = new ZipArchive(stream, ZipArchiveMode.Read))
                    archive.ExtractToDirectory(fresh);
                File.WriteAllText(Path.Combine(fresh,"installed.txt"),version);
                Directory.Move(fresh,dest);
            }
            var exe = Path.Combine(dest,"Veyra.exe");
            Shortcut("Veyra Beta",exe,"");
            if (File.Exists(Path.Combine(local,"Typo-Veyra","Open Veyra.html")))
                Shortcut("Veyra Creator",exe,"--creator");
            if (!quiet) MessageBox.Show("Installed. Open Veyra Beta from Start. Your invitations and local data remain separate from the app files.");
            return 0;
        } catch (Exception e) {
            if(!quiet) MessageBox.Show(e.Message,"Installation failed");
            return 1;
        }
    }
}
