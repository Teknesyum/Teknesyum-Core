using Avalonia;
using Avalonia.Controls.ApplicationLifetimes;
using Avalonia.Markup.Xaml;

namespace Uygulama;

public partial class App : Application
{
    public override void Initialize() => AvaloniaXamlLoader.Load(this);

    public override void OnFrameworkInitializationCompleted()
    {
        Tema.Yukle(Resources);
        Dil.Yukle();
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime masaustu)
            masaustu.MainWindow = new AnaPencere();
        base.OnFrameworkInitializationCompleted();
    }
}
