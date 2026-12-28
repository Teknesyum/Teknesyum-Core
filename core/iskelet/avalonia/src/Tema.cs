using Avalonia;
using System.Text.Json;
using Avalonia.Controls;
using Avalonia.Media;

namespace Uygulama;

public static class Tema
{
    public static void Yukle(IResourceDictionary kaynaklar)
    {
        var dosya = Directory.GetFiles(Path.Combine(AppContext.BaseDirectory, "theme"), "*.tokens.json").Order().First();
        using var belge = JsonDocument.Parse(File.ReadAllText(dosya));
        foreach (var grup in belge.RootElement.EnumerateObject().Where(g => g.Name != "meta"))
            foreach (var jeton in grup.Value.EnumerateObject())
                Ekle(kaynaklar, grup.Name + "." + jeton.Name, jeton.Value);
    }

    private static void Ekle(IResourceDictionary kaynaklar, string ad, JsonElement jeton)
    {
        if (jeton.TryGetProperty("chain", out var zincir))
        {
            kaynaklar[ad] = new FontFamily(string.Join(", ", zincir.EnumerateArray().Select(f => f.GetString())));
            return;
        }
        var deger = jeton.GetProperty("value");
        if (deger.ValueKind == JsonValueKind.String)
        {
            var firca = new SolidColorBrush(Color.Parse(deger.GetString()!));
            kaynaklar[ad] = firca;
            return;
        }
        kaynaklar[ad] = deger.GetDouble();
        kaynaklar[ad + ".kenar"] = new Thickness(deger.GetDouble());
        kaynaklar[ad + ".alt"] = new Thickness(0, 0, 0, deger.GetDouble());
    }
}
