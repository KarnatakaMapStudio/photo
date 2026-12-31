using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace KarnatakaPhotoStudio {
    internal static class Program {
        [STAThread] private static void Main() {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new StudioForm());
        }
    }
    sealed class StudioForm : Form {
        private readonly WebView2 view = new WebView2();
        private const string Home = "https://photostudio.local/";
        public StudioForm() {
            Text = "Karnataka Photo Studio";
            BackColor = Color.FromArgb(20,32,44);
            Width = 1240; Height = 820;
            MinimumSize = new Size(420,540);
            StartPosition = FormStartPosition.CenterScreen;
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            view.Dock = DockStyle.Fill; Controls.Add(view);
            Shown += Initialize;
        }
        private async void Initialize(object sender, EventArgs args) {
            try {
                string assets = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web-assets");
                if (!File.Exists(Path.Combine(assets,"index.html"))) throw new IOException("Studio files are missing.");
                string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"KarnatakaPhotoStudio","WebViewProfile");
                var environment = await CoreWebView2Environment.CreateAsync(null, profile);
                await view.EnsureCoreWebView2Async(environment);
                var core = view.CoreWebView2;
                core.Settings.AreDevToolsEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.IsZoomControlEnabled = true;
                core.SetVirtualHostNameToFolderMapping("photostudio.local",assets,CoreWebView2HostResourceAccessKind.DenyCors);
                core.NavigationStarting += (s,e) => {
                    Uri uri; if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out uri) || uri.Scheme!="https" || uri.Host!="photostudio.local") e.Cancel=true;
                };
                core.NewWindowRequested += (s,e) => {e.Handled=true;};
                // WebView2 handles user-initiated file input and blob downloads natively.
                core.Navigate(Home+"index.html");
            } catch (Exception e) {
                MessageBox.Show(this,"Could not start Karnataka Photo Studio. Microsoft Edge WebView2 Runtime is required.\n\n"+e.Message,"Startup error",MessageBoxButtons.OK,MessageBoxIcon.Error);
            }
        }
    }
}
