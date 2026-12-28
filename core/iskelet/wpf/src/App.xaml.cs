using System.Windows;

namespace Uygulama;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        Tema.Yukle(Resources);
        Dil.Yukle();
        base.OnStartup(e);
    }
}
