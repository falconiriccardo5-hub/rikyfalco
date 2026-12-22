// Effetti particellari dei reel, in C++. Scrive fotogrammi RGBA grezzi su stdout; ffmpeg li salva in PNG trasparenti.
// Uso: fx <steam|confetti|lines|puff> | ffmpeg -f rawvideo -pix_fmt rgba -s 540x540 -r 30 -i - out/%02d.png
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <random>
#include <string>
#include <vector>

constexpr int W = 540, H = 540;
struct RGB { double r, g, b; };
struct Img {
  std::vector<double> a = std::vector<double>(W * H, 0), r = a, g = a, b = a;
  void px(int x, int y, RGB c, double k) {
    if (x < 0 || y < 0 || x >= W || y >= H || k <= 0) return;
    k = std::min(k, 1.0); int i = y * W + x;
    double na = k + a[i] * (1 - k);
    r[i] = (c.r * k + r[i] * a[i] * (1 - k)) / na; g[i] = (c.g * k + g[i] * a[i] * (1 - k)) / na; b[i] = (c.b * k + b[i] * a[i] * (1 - k)) / na;
    a[i] = na;
  }
  // rettangolo ruotato con bordo morbido (w, h = semilati)
  void rect(double cx, double cy, double w, double h, double ang, RGB c, double k) {
    double R = std::hypot(w, h) + 2, cs = std::cos(ang), sn = std::sin(ang);
    for (int y = int(cy - R); y <= int(cy + R); y++) for (int x = int(cx - R); x <= int(cx + R); x++) {
      double dx = x - cx, dy = y - cy, u = std::abs(dx * cs + dy * sn) - w, v = std::abs(-dx * sn + dy * cs) - h;
      px(x, y, c, k * std::clamp(0.5 - std::max(u, v), 0.0, 1.0));
    }
  }
  void disc(double cx, double cy, double R, RGB c, double k, double soft = 1) {
    for (int y = int(cy - R - 2); y <= int(cy + R + 2); y++) for (int x = int(cx - R - 2); x <= int(cx + R + 2); x++)
      px(x, y, c, k * std::clamp((R - std::hypot(x - cx, y - cy)) / soft + 0.5, 0.0, 1.0));
  }
  void out() const {
    std::vector<uint8_t> o(W * H * 4);
    for (int i = 0; i < W * H; i++) { o[i * 4] = uint8_t(r[i]); o[i * 4 + 1] = uint8_t(g[i]); o[i * 4 + 2] = uint8_t(b[i]); o[i * 4 + 3] = uint8_t(std::min(a[i], 1.0) * 255); }
    fwrite(o.data(), 1, o.size(), stdout);
  }
};
const RGB INK{17, 17, 17}, VIOLET{109, 59, 210}, LILAC{183, 155, 242}, WHITE{255, 255, 255}, AMBER{245, 158, 11};
const double PI = std::acos(-1.0);

int main(int argc, char** argv) {
  std::string k = argc > 1 ? argv[1] : "confetti";
  std::mt19937 rng(7); std::uniform_real_distribution<double> U(0, 1);
  if (k == "steam") {              // vapore in ciclo continuo (45 fotogrammi)
    const int N = 45;
    for (int f = 0; f < N; f++) { Img m;
      for (int s = 0; s < 3; s++) for (int j = 0; j < 90; j++) {
        double v = j / 89.0, ph = 2 * PI * f / N, x = 170 + s * 100 + 26 * std::sin(v * 7 - ph + s * 1.7) * (0.3 + v), y = 500 - v * 420;
        double pulse = 0.6 + 0.4 * std::sin(v * 6 - ph * 2 + s);
        m.disc(x, y, 9 + 15 * v, WHITE, 0.16 * std::sin(v * PI) * pulse, 10);
      }
      m.out(); }
  } else if (k == "confetti") {    // scoppio di coriandoli con gravità (40 fotogrammi)
    struct P { double vx, vy, w, h, a, va; RGB c; }; std::vector<P> ps; RGB pal[4] = {VIOLET, LILAC, AMBER, WHITE};
    for (int i = 0; i < 90; i++) { double an = U(rng) * 2 * PI, sp = 5 + U(rng) * 13;
      ps.push_back({std::cos(an) * sp, std::sin(an) * sp - 5, 4 + U(rng) * 6, 3 + U(rng) * 4, U(rng) * PI, (U(rng) - 0.5) * 0.6, pal[i % 4]}); }
    for (int f = 0; f < 40; f++) { Img m; double t = f, fade = std::clamp((40 - t) / 12, 0.0, 1.0);
      for (auto& p : ps) { double d = (1 - std::pow(0.93, t)) / 0.07, x = 270 + p.vx * d, y = 270 + p.vy * d + 0.16 * t * t, h = p.h * std::abs(std::cos(p.a * 3 + t * 0.35)) + 1.5;
        m.rect(x, y, p.w + 2.5, h + 2.5, p.a + p.va * t, INK, fade); m.rect(x, y, p.w, h, p.a + p.va * t, p.c, fade); }
      m.out(); }
  } else if (k == "lines") {       // linee d'impatto attorno a un oggetto (14 fotogrammi)
    std::vector<double> an, ln; for (int i = 0; i < 26; i++) { an.push_back((i + U(rng) * 0.6) / 26 * 2 * PI); ln.push_back(0.5 + U(rng) * 0.5); }
    for (int f = 0; f < 14; f++) { Img m; double p = 1 - std::pow(1 - f / 13.0, 3);
      for (int i = 0; i < 26; i++) { double r0 = 150 + 95 * p, len = 60 * ln[i] * (1 - p) + 2, rc = r0 + len, c = std::cos(an[i]), s = std::sin(an[i]);
        m.rect(270 + c * rc, 270 + s * rc, len + 3, 7, an[i], INK, 1 - p * p); m.rect(270 + c * rc, 270 + s * rc, len, 4, an[i], i % 3 ? VIOLET : AMBER, 1 - p * p); }
      m.out(); }
  } else {                         // sbuffo di polvere a terra (18 fotogrammi)
    struct D { double a, s, r; }; std::vector<D> ds; for (int i = 0; i < 14; i++) ds.push_back({PI + U(rng) * PI, 0.4 + U(rng) * 0.6, 16 + U(rng) * 22});
    for (int f = 0; f < 18; f++) { Img m; double p = 1 - std::pow(1 - f / 17.0, 2);
      for (auto& d : ds) { double x = 270 + std::cos(d.a) * 210 * p * d.s, y = 440 + std::sin(d.a) * 70 * p * d.s, r = d.r * (1 - p * 0.75);
        m.disc(x, y, r + 4, INK, 1 - p); }
      for (auto& d : ds) { double x = 270 + std::cos(d.a) * 210 * p * d.s, y = 440 + std::sin(d.a) * 70 * p * d.s, r = d.r * (1 - p * 0.75);
        m.disc(x, y, r, RGB{240, 236, 228}, 1 - p); }
      m.out(); }
  }
}
