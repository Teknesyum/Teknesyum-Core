using System.Globalization;
using System.IO;
using System.Text.Json;
using CodingSeb.Localization;
using CodingSeb.Localization.Loaders;

namespace Uygulama;

public sealed record DilSecenegi(string Kimlik, string Ad)
{
    public override string ToString() => Ad;
}

public static class Dil
{
    public static IReadOnlyList<DilSecenegi> Hepsi { get; private set; } = [];

    public static string Secili
    {
        get => Loc.Instance.CurrentLanguage;
        set => Loc.Instance.CurrentLanguage = value;
    }

    public static void Yukle()
    {
        var klasor = Path.Combine(AppContext.BaseDirectory, "locales");
        var diller = new List<DilSecenegi>();
        foreach (var dosya in Directory.GetFiles(klasor, "*.json").Order())
        {
            var dil = Path.GetFileNameWithoutExtension(dosya);
            using var belge = JsonDocument.Parse(File.ReadAllText(dosya));
            Ekle(belge.RootElement, "", dil);
            diller.Add(new(dil, Loc.Tr("dil.ad", dil, dil)));
        }
        Hepsi = diller;
        Loc.Instance.FallbackLanguage = "en";
        Loc.Instance.UseFallbackLanguage = true;
        var sistem = CultureInfo.CurrentUICulture;
        Secili = diller.FirstOrDefault(d => d.Kimlik == sistem.Name || d.Kimlik == sistem.TwoLetterISOLanguageName)?.Kimlik ?? "en";
    }

    public static string Metin(string anahtar, params (string Ad, object Deger)[] degerler) =>
        degerler.Aggregate(Loc.Tr(anahtar), (m, d) => m.Replace("{" + d.Ad + "}", d.Deger.ToString()));

    public static string Cogul(string anahtar, int sayi) =>
        Metin(anahtar + (sayi == 1 ? ".one" : ".other"), ("sayi", sayi));

    private static void Ekle(JsonElement dugum, string anahtar, string dil)
    {
        if (dugum.ValueKind == JsonValueKind.Object)
            foreach (var alt in dugum.EnumerateObject())
                Ekle(alt.Value, anahtar.Length == 0 ? alt.Name : anahtar + "." + alt.Name, dil);
        else
            LocalizationLoader.Instance.AddTranslation(anahtar, dil, dugum.GetString()!);
    }
}
