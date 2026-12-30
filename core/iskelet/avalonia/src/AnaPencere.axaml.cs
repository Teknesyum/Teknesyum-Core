using Avalonia.Controls;
using Avalonia.Interactivity;
using Jeek.Avalonia.Localization;
using Teknesyum.Theme;

namespace Uygulama;

public partial class AnaPencere : Window
{
    private int _sayi = 1;

    public AnaPencere()
    {
        InitializeComponent();
        Diller.ItemsSource = Dil.Hepsi;
        Diller.SelectedItem = Dil.Hepsi.First(d => d.Kimlik == Localizer.Language);
        Temalar.ItemsSource = Tema.Hepsi;
        Temalar.SelectedItem = Tema.Hepsi.First(t => t.Kimlik == Tema.Secili);
    }

    private void DosyaEkle(object? sender, RoutedEventArgs e)
    {
        _sayi++;
        Yenile();
    }

    private void DilDegisti(object? sender, SelectionChangedEventArgs e)
    {
        if (Diller.SelectedItem is not DilSecenegi dil) return;
        Localizer.Language = dil.Kimlik;
        Yenile();
    }

    private void TemaDegisti(object? sender, SelectionChangedEventArgs e)
    {
        if (Temalar.SelectedItem is TemaBilgisi tema) Tema.Sec(tema.Kimlik);
    }

    private void Yenile()
    {
        Selam.Text = Dil.Metin("ana.selam", ("ad", Title ?? ""));
        Dosya.Text = Dil.Cogul("ana.dosya", _sayi);
        Tasima.Text = Dil.Metin("ana.tasima", ("kaynak", "A"), ("hedef", "B"));
    }
}
