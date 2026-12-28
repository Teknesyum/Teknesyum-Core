using System.Globalization;
using System.Text.Json;
using Jeek.Avalonia.Localization;

namespace Uygulama;

public sealed record DilSecenegi(string Kimlik, string Ad)
{
    public override string ToString() => Ad;
}

public static class Dil
{
    public static IReadOnlyList<DilSecenegi> Hepsi { get; private set; } = [];

    public static void Yukle()
    {
        var klasor = Path.Combine(AppContext.BaseDirectory, "locales");
        Hepsi = [.. Directory.GetFiles(klasor, "*.json").Order().Select(Oku)];
        var sistem = CultureInfo.CurrentUICulture;
        Localizer.SetLocalizer(new JsonLocalizer(klasor));
        Localizer.FallbackLanguage = "en";
        Localizer.Language = Hepsi.FirstOrDefault(d => d.Kimlik == sistem.Name || d.Kimlik == sistem.TwoLetterISOLanguageName)?.Kimlik ?? "en";
    }

    public static string Metin(string anahtar, params (string Ad, object Deger)[] degerler) =>
        degerler.Aggregate(Localizer.Get(anahtar), (m, d) => m.Replace("{" + d.Ad + "}", d.Deger.ToString()));

    public static string Cogul(string anahtar, int sayi) =>
        Metin(anahtar + (sayi == 1 ? ".one" : ".other"), ("sayi", sayi));

    private static DilSecenegi Oku(string dosya)
    {
        var dil = Path.GetFileNameWithoutExtension(dosya);
        using var belge = JsonDocument.Parse(File.ReadAllText(dosya));
        return new(dil, belge.RootElement.GetProperty("dil").GetProperty("ad").GetString() ?? dil);
    }
}
