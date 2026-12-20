using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
class Carnival {
 [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);
 static string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CarnivalNevermore","Midway");
 static string site=Path.Combine(root,"Game");
 static bool test;
 static void Extract(string file,string folder){
 using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(file)){
 var path=Path.Combine(folder,file);
 using(var f=File.Create(path))s.CopyTo(f);
 }}
 [STAThread] static void Main(string[] args){
 try{SetProcessDpiAwarenessContext(new IntPtr(-4));}catch(EntryPointNotFoundException){}
 test=args.Length>0&&args[0]=="--test";
 try{
 if(test){root=Path.GetFullPath("work/HostTest");site=Path.Combine(root,"Game");} Directory.CreateDirectory(site);
 foreach(string f in new[]{"Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll","LICENSE.txt","NOTICE.txt"})Extract(f,root);
 Extract("CarnivalNevermore.html",site);
 AppDomain.CurrentDomain.AssemblyResolve+=(sender,e)=>{string n=new AssemblyName(e.Name).Name;return n=="Microsoft.Web.WebView2.Core"||n=="Microsoft.Web.WebView2.WinForms"?Assembly.Load(File.ReadAllBytes(Path.Combine(root,n+".dll"))):null;};
 Application.EnableVisualStyles();Run();
 }catch(Exception ex){Fail(ex);}
 }
 static void Fail(Exception ex){if(test)Console.WriteLine(ex);else MessageBox.Show(ex.Message,"Carnival Nevermore");Environment.ExitCode=1;}
 static void Run(){
 CoreWebView2Environment.SetLoaderDllFolderPath(root);
 var form=new Form(){Text="Carnival Nevermore",StartPosition=FormStartPosition.CenterScreen,ClientSize=new System.Drawing.Size(Math.Min(1280,Screen.PrimaryScreen.WorkingArea.Width-40),Math.Min(720,Screen.PrimaryScreen.WorkingArea.Height-72)),BackColor=System.Drawing.Color.Black};
 if(test){form.Opacity=0;form.ShowInTaskbar=false;}
 var web=new WebView2(){Dock=DockStyle.Fill};form.Controls.Add(web);
 form.Shown+=async delegate{
 try{
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,test?"TestProfile":"Profile"),new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required"));
 await web.EnsureCoreWebView2Async(env);
 var core=web.CoreWebView2;core.Settings.AreDefaultContextMenusEnabled=false;
 core.SetVirtualHostNameToFolderMapping("midway.example",site,CoreWebView2HostResourceAccessKind.DenyCors);
 bool full=false;
 var bounds=form.Bounds;var state=form.WindowState;
 core.WebMessageReceived+=(sender,e)=>{
 if(e.Source!="https://midway.example/CarnivalNevermore.html")return;
 var msg=e.TryGetWebMessageAsString();if(msg=="quit"){form.BeginInvoke(new Action(form.Close));return;}if(msg!="fullscreen")return;
 full=!full;
 if(full){state=form.WindowState;bounds=state==FormWindowState.Normal?form.Bounds:form.RestoreBounds;
 var screen=Screen.FromControl(form);form.WindowState=FormWindowState.Normal;form.FormBorderStyle=FormBorderStyle.None;form.Bounds=screen.Bounds;}
 else{form.FormBorderStyle=FormBorderStyle.Sizable;form.Bounds=bounds;form.WindowState=state;}
 core.PostWebMessageAsString(full?"full":"window");web.Focus();
 };
 core.ContainsFullScreenElementChanged+=delegate{form.FormBorderStyle=core.ContainsFullScreenElement?FormBorderStyle.None:FormBorderStyle.Sizable;form.WindowState=core.ContainsFullScreenElement?FormWindowState.Maximized:FormWindowState.Normal;};
 if(test)core.NavigationCompleted+=async delegate{await System.Threading.Tasks.Task.Delay(1600);string result=await core.ExecuteScriptAsync("mode==='title' && T>0");await core.ExecuteScriptAsync("full()");await System.Threading.Tasks.Task.Delay(400); bool entered=full; await core.ExecuteScriptAsync("full()");await System.Threading.Tasks.Task.Delay(400); Console.WriteLine("Launch "+result+" fullscreen "+entered+" restored "+(!full));Environment.ExitCode=result=="true"&&entered&&!full?0:2;await core.ExecuteScriptAsync("quitGame()");};
 core.Navigate("https://midway.example/CarnivalNevermore.html");web.Focus();
 }catch(Exception ex){Fail(ex);form.Close();}
 };
 Application.Run(form);
 }
}


