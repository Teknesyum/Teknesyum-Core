using System.Windows;
using Teknesyum.Theme;

namespace Uygulama;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        Tema.Baslat();
        Dil.Yukle();
        base.OnStartup(e);
    }
}
