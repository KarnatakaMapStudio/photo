using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

static class Bootstrap {
    [STAThread] static void Main() {
        try {
            var root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"KarnatakaPhotoStudio","1.8-v33");
            var app=Path.Combine(root,"KarnatakaPhotoStudio.exe");
            if(!File.Exists(app)) {
                var temporary=root+"-"+Guid.NewGuid().ToString("N");
                Directory.CreateDirectory(temporary);
                var zipPath=Path.Combine(temporary,"payload.zip");
                using(var resource=Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip")) {
                    if(resource==null) throw new IOException("Missing application payload.");
                    using(var output=File.Create(zipPath)) resource.CopyTo(output);
                }
                var unpacked=Path.Combine(temporary,"app");
                ZipFile.ExtractToDirectory(zipPath,unpacked);
                if(!File.Exists(Path.Combine(unpacked,"KarnatakaPhotoStudio.exe"))) throw new IOException("Incomplete application payload.");
                Directory.CreateDirectory(Path.GetDirectoryName(root));
                if(!Directory.Exists(root)) Directory.Move(unpacked,root);
                Directory.Delete(temporary,true);
            }
            Process.Start(new ProcessStartInfo(app){WorkingDirectory=root,UseShellExecute=true});
        } catch(Exception e) {
            MessageBox.Show("Unable to start Karnataka Photo Studio.\n\n"+e.Message,"Karnataka Photo Studio",MessageBoxButtons.OK,MessageBoxIcon.Error);
        }
    }
}
