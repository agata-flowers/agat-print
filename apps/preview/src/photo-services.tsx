import { useEffect, useRef, useState } from "react";
import type { CustomerLocale } from "@agat/i18n";
import type { PremiumService } from "./premium-services";
import "./photo-services.css";

type Localized = Record<CustomerLocale, string>;
type PhotoProfile = {
  id: string;
  title: Localized;
  subtitle: Localized;
  widthMm: number;
  heightMm: number;
  background: "white" | "light" | "custom";
  digital: boolean;
  printed: boolean;
  clothingAllowed: boolean;
  verified: false;
  source: Localized;
  checkedAt: string;
  visual: number;
};

export type PhotoServiceCartItem = {
  id: string;
  kind: "photo-service";
  profileId: string;
  title: Localized;
  format: string;
  packageId: string;
  quantity: number;
  digitalCopy: boolean;
  clothing: string;
  priceMinor: number;
  approvedInSession: true;
};

type PhotoDraft = {
  profileId: string;
  countryId?: string;
  customWidth?: string;
  customHeight?: string;
  customBackground?: string;
  orientation?: string;
  requirements?: string;
  clothing: string;
  fileName?: string;
  fileType?: string;
  approved: boolean;
  packageId: string;
  digitalCopy: boolean;
};

const t = (locale: CustomerLocale, ru: string, uz: string, en: string) =>
  ({ ru, uz, en })[locale];
const l = (value: Localized, locale: CustomerLocale) => value[locale];
const L = (ru: string, uz: string, en: string): Localized => ({ ru, uz, en });

export const photoProfiles: PhotoProfile[] = [
  {
    id: "3x4",
    title: L("Фото 3×4", "3×4 fotosurat", "3×4 photo"),
    subtitle: L(
      "Для анкет и документов",
      "Anketa va hujjatlar uchun",
      "For forms and documents",
    ),
    widthMm: 30,
    heightMm: 40,
    background: "white",
    digital: true,
    printed: true,
    clothingAllowed: true,
    verified: false,
    source: L(
      "Демонстрационный профиль",
      "Namoyish profili",
      "Demonstration profile",
    ),
    checkedAt: "2026-11-28",
    visual: 0,
  },
  {
    id: "visa",
    title: L("Фото на визу", "Viza uchun foto", "Visa photo"),
    subtitle: L(
      "Выберите страну назначения",
      "Mamlakatni tanlang",
      "Choose destination",
    ),
    widthMm: 35,
    heightMm: 45,
    background: "light",
    digital: true,
    printed: true,
    clothingAllowed: false,
    verified: false,
    source: L(
      "Профиль требует проверки по официальному источнику",
      "Profil rasmiy manba orqali tekshirilishi kerak",
      "Profile requires official-source verification",
    ),
    checkedAt: "2026-11-28",
    visual: 1,
  },
  {
    id: "green-card",
    title: L("Фото на Green Card", "Green Card fotosurati", "Green Card photo"),
    subtitle: L(
      "Отдельный демонстрационный профиль",
      "Alohida namoyish profili",
      "Separate demonstration profile",
    ),
    widthMm: 51,
    heightMm: 51,
    background: "white",
    digital: true,
    printed: true,
    clothingAllowed: false,
    verified: false,
    source: L(
      "Непроверенный демонстрационный профиль",
      "Tekshirilmagan namoyish profili",
      "Unverified demonstration profile",
    ),
    checkedAt: "2026-11-28",
    visual: 2,
  },
  {
    id: "9x12",
    title: L("Фото 9×12", "9×12 fotosurat", "9×12 photo"),
    subtitle: L("Портретный формат", "Portret formati", "Portrait format"),
    widthMm: 90,
    heightMm: 120,
    background: "custom",
    digital: true,
    printed: true,
    clothingAllowed: true,
    verified: false,
    source: L(
      "Демонстрационный профиль",
      "Namoyish profili",
      "Demonstration profile",
    ),
    checkedAt: "2026-11-28",
    visual: 3,
  },
  {
    id: "10x15",
    title: L("Фото 10×15", "10×15 fotosurat", "10×15 photo"),
    subtitle: L(
      "Классическая фотопечать",
      "Klassik fotochop",
      "Classic photo print",
    ),
    widthMm: 100,
    heightMm: 150,
    background: "custom",
    digital: true,
    printed: true,
    clothingAllowed: true,
    verified: false,
    source: L(
      "Демонстрационный профиль",
      "Namoyish profili",
      "Demonstration profile",
    ),
    checkedAt: "2026-11-28",
    visual: 4,
  },
  {
    id: "full-length",
    title: L(
      "Фото во весь рост",
      "To‘liq bo‘y fotosurati",
      "Full-length photo",
    ),
    subtitle: L(
      "Отдельное кадрирование и размер",
      "Alohida kesish va o‘lcham",
      "Dedicated crop and size",
    ),
    widthMm: 100,
    heightMm: 150,
    background: "custom",
    digital: true,
    printed: true,
    clothingAllowed: true,
    verified: false,
    source: L(
      "Демонстрационный профиль",
      "Namoyish profili",
      "Demonstration profile",
    ),
    checkedAt: "2026-11-28",
    visual: 5,
  },
  {
    id: "custom",
    title: L(
      "Свой формат фотографии",
      "Shaxsiy foto formati",
      "Custom photo format",
    ),
    subtitle: L(
      "Размер, фон и ориентация",
      "O‘lcham, fon va yo‘nalish",
      "Size, background and orientation",
    ),
    widthMm: 40,
    heightMm: 50,
    background: "custom",
    digital: true,
    printed: true,
    clothingAllowed: true,
    verified: false,
    source: L(
      "Параметры задаёт пользователь",
      "Parametrlarni foydalanuvchi belgilaydi",
      "Customer-defined parameters",
    ),
    checkedAt: "2026-11-28",
    visual: 6,
  },
];

const countries = [
  ["schengen", "Шенген", "Shengen", "Schengen"],
  ["usa", "США", "AQSh", "United States"],
  ["uk", "Великобритания", "Buyuk Britaniya", "United Kingdom"],
  ["canada", "Канада", "Kanada", "Canada"],
  ["china", "Китай", "Xitoy", "China"],
  ["korea", "Южная Корея", "Janubiy Koreya", "South Korea"],
  ["japan", "Япония", "Yaponiya", "Japan"],
  ["uae", "ОАЭ", "BAA", "UAE"],
  ["turkey", "Турция", "Turkiya", "Türkiye"],
  ["other", "Другие страны", "Boshqa davlatlar", "Other countries"],
] as const;

const packages = [
  { id: "4", count: 4, price: 25_000 },
  { id: "6", count: 6, price: 32_000 },
  { id: "12", count: 12, price: 49_000 },
];

const initialDraft: PhotoDraft = {
  profileId: "",
  clothing: "original",
  approved: false,
  packageId: "6",
  digitalCopy: false,
};

const routeStep = (route: string) => {
  const path = route.split("?")[0] ?? "/photo-services";
  if (path.endsWith("/visa")) return "visa";
  if (path.endsWith("/custom")) return "custom";
  if (path.endsWith("/upload")) return "upload";
  if (path.endsWith("/processing")) return "processing";
  if (path.endsWith("/review")) return "review";
  if (path.endsWith("/package")) return "package";
  return "select";
};

function PhotoProgress({
  locale,
  step,
}: {
  locale: CustomerLocale;
  step: string;
}) {
  const labels = [
    ["select", t(locale, "Формат", "Format", "Format")],
    ["upload", t(locale, "Фото", "Foto", "Photo")],
    ["processing", t(locale, "Обработка", "Ishlov", "Processing")],
    ["review", t(locale, "Проверка", "Tekshiruv", "Review")],
    ["package", t(locale, "Комплект", "To‘plam", "Package")],
  ];
  const normalized = step === "visa" || step === "custom" ? "select" : step;
  const active = labels.findIndex(([id]) => id === normalized);
  return (
    <ol
      className="photo-progress"
      aria-label={t(
        locale,
        "Этапы заказа",
        "Buyurtma bosqichlari",
        "Order steps",
      )}
    >
      {labels.map(([id, label], index) => (
        <li className={index <= active ? "active" : ""} key={id}>
          <b>{index + 1}</b>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function ApparelVisual({ kind }: { kind: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 100">
      <path
        d="M35 18 17 29 8 58l20 7 7-19v45h50V46l7 19 20-7-9-29-18-11-13 11H48Z"
        fill={
          kind === "original"
            ? "#d8b7aa"
            : kind === "female"
              ? "#7b2730"
              : "#2f3544"
        }
      />
      <path d="m48 20 12 17 12-17-4-9H52Z" fill="#f9e6dc" />
      {kind === "tie" ? (
        <path d="m60 35-6 28 6 10 6-10Z" fill="#8e142a" />
      ) : null}
      {kind === "female" ? (
        <path d="M45 34h30l8 57H37Z" fill="#9f3440" opacity=".55" />
      ) : null}
    </svg>
  );
}

function SelectionPage({
  locale,
  select,
}: {
  locale: CustomerLocale;
  select: (profile: PhotoProfile) => void;
}) {
  return (
    <section className="photo-selection">
      <header className="photo-page-heading">
        <span>
          {t(locale, "Фотоуслуги", "Fotoxizmatlar", "Photo services")}
        </span>
        <h1>
          {t(
            locale,
            "Выберите формат фотографии",
            "Fotosurat formatini tanlang",
            "Choose a photo format",
          )}
        </h1>
        <p>
          {t(
            locale,
            "Каждый вариант открывает отдельный безопасный сценарий подготовки.",
            "Har bir variant alohida xavfsiz tayyorlash jarayonini ochadi.",
            "Each option opens a dedicated, safe preparation journey.",
          )}
        </p>
      </header>
      <div className="photo-format-grid">
        {photoProfiles.map((profile) => (
          <button
            data-photo-profile={profile.id}
            key={profile.id}
            onClick={() => select(profile)}
            type="button"
          >
            <span
              className={`photo-format-visual visual-${profile.visual}`}
              aria-hidden="true"
            >
              <i />
            </span>
            <strong>{l(profile.title, locale)}</strong>
            <small>{l(profile.subtitle, locale)}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

export function PhotoServicesFlow({
  locale,
  route,
  navigate,
  addToCart,
  buyNow,
}: {
  locale: CustomerLocale;
  route: string;
  navigate: (path: string) => void;
  addToCart: (item: PhotoServiceCartItem) => void;
  buyNow: (item: PhotoServiceCartItem) => void;
}) {
  const step = routeStep(route);
  const [draft, setDraft] = useState<PhotoDraft>(initialDraft);
  const [imageUrl, setImageUrl] = useState("");
  const [imageName, setImageName] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [processIndex, setProcessIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const profile = photoProfiles.find((item) => item.id === draft.profileId);

  useEffect(
    () => () => streamRef.current?.getTracks().forEach((track) => track.stop()),
    [],
  );
  useEffect(() => {
    if (!imageUrl || draft.approved) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [draft.approved, imageUrl]);
  useEffect(() => {
    if (["processing", "review", "package"].includes(step) && !imageUrl)
      navigate("/photo-services/upload?recovery=missing-photo");
  }, [imageUrl, navigate, step]);
  useEffect(() => {
    if (step !== "processing" || !imageUrl) return;
    setProcessIndex(0);
    const timer = setInterval(
      () => setProcessIndex((value) => Math.min(value + 1, 7)),
      140,
    );
    const done = setTimeout(() => navigate("/photo-services/review"), 1250);
    return () => {
      clearInterval(timer);
      clearTimeout(done);
    };
  }, [imageUrl, navigate, step]);

  const chooseProfile = (next: PhotoProfile) => {
    setDraft({ ...initialDraft, profileId: next.id });
    navigate(
      next.id === "visa"
        ? "/photo-services/visa"
        : next.id === "custom" || next.id === "full-length"
          ? "/photo-services/custom"
          : "/photo-services/upload",
    );
  };
  const loadFile = (file?: File) => {
    setUploadError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError(
        t(
          locale,
          "Поддерживаются только JPEG, PNG и WebP.",
          "Faqat JPEG, PNG va WebP qo‘llab-quvvatlanadi.",
          "Only JPEG, PNG and WebP are supported.",
        ),
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(
        t(
          locale,
          "Файл больше 10 МБ.",
          "Fayl 10 MB dan katta.",
          "The file exceeds 10 MB.",
        ),
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const nextUrl = reader.result;
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth < 200 || probe.naturalHeight < 200) {
          setUploadError(
            t(
              locale,
              "Разрешение фотографии слишком низкое. Выберите изображение не менее 200×200 px.",
              "Fotosurat aniqligi juda past. Kamida 200×200 px rasm tanlang.",
              "The photo resolution is too low. Choose an image of at least 200×200 px.",
            ),
          );
          return;
        }
        setImageUrl(nextUrl);
        setImageName(file.name);
        setDraft((current) => ({
          ...current,
          fileName: file.name,
          fileType: file.type,
          approved: false,
        }));
      };
      probe.onerror = () =>
        setUploadError(
          t(
            locale,
            "Не удалось прочитать изображение. Выберите другой файл.",
            "Tasvirni o‘qib bo‘lmadi. Boshqa fayl tanlang.",
            "The image could not be read. Choose another file.",
          ),
        );
      probe.src = nextUrl;
    };
    reader.readAsDataURL(file);
  };
  const openCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        t(
          locale,
          "Камера не поддерживается этим браузером.",
          "Bu brauzer kamerani qo‘llamaydi.",
          "This browser does not support camera capture.",
        ),
      );
      return;
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = streamRef.current;
      });
    } catch {
      setCameraError(
        t(
          locale,
          "Доступ к камере отклонён. Разрешите его в настройках браузера или загрузите файл.",
          "Kameraga ruxsat berilmadi. Brauzer sozlamalarida ruxsat bering yoki fayl yuklang.",
          "Camera access was denied. Allow it in browser settings or upload a file.",
        ),
      );
    }
  };
  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setImageUrl(canvas.toDataURL("image/jpeg", 0.9));
    setImageName("camera-capture.jpg");
    setDraft((current) => ({
      ...current,
      fileName: "camera-capture.jpg",
      fileType: "image/jpeg",
      approved: false,
    }));
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setCameraOpen(false);
  };

  const goBack = () => history.back();
  const processLabels = [
    t(
      locale,
      "Проверка исходной фотографии",
      "Asl fotosuratni tekshirish",
      "Checking original photo",
    ),
    t(locale, "Определение лица", "Yuzni aniqlash", "Detecting face"),
    t(locale, "Обработка фона", "Fonga ishlov berish", "Processing background"),
    t(locale, "Кадрирование", "Kesish", "Cropping"),
    t(
      locale,
      "Коррекция освещения",
      "Yoritishni tuzatish",
      "Correcting lighting",
    ),
    t(locale, "Подготовка одежды", "Kiyimni tayyorlash", "Preparing attire"),
    t(
      locale,
      "Проверка параметров",
      "Parametrlarni tekshirish",
      "Checking parameters",
    ),
    t(
      locale,
      "Подготовка результата",
      "Natijani tayyorlash",
      "Preparing result",
    ),
  ];
  const selectedPackage =
    packages.find((item) => item.id === draft.packageId) ?? packages[1]!;
  const total = selectedPackage.price + (draft.digitalCopy ? 15_000 : 0);
  const cartItem = (): PhotoServiceCartItem => ({
    id: `photo-${draft.profileId}-${Date.now()}`,
    kind: "photo-service",
    profileId: draft.profileId,
    title: profile?.title ?? photoProfiles[0]!.title,
    format: profile
      ? `${draft.customWidth || profile.widthMm}×${draft.customHeight || profile.heightMm} mm`
      : "",
    packageId: draft.packageId,
    quantity: selectedPackage.count,
    digitalCopy: draft.digitalCopy,
    clothing: draft.clothing,
    priceMinor: total,
    approvedInSession: true,
  });

  return (
    <div className="photo-flow" data-photo-step={step}>
      <button className="photo-back" onClick={goBack} type="button">
        ← {t(locale, "Назад", "Orqaga", "Back")}
      </button>
      <PhotoProgress locale={locale} step={step} />
      {step === "select" ? (
        <SelectionPage locale={locale} select={chooseProfile} />
      ) : null}
      {step === "visa" ? (
        <section className="photo-country-page">
          <header className="photo-page-heading">
            <span>
              {t(locale, "Визовый профиль", "Viza profili", "Visa profile")}
            </span>
            <h1>
              {t(
                locale,
                "Выберите страну или направление",
                "Mamlakat yoki yo‘nalishni tanlang",
                "Choose a country or destination",
              )}
            </h1>
            <p>
              {t(
                locale,
                "Профили ниже демонстрационные и не являются подтверждением официального соответствия.",
                "Quyidagi profillar namoyish uchun va rasmiy muvofiqlikni tasdiqlamaydi.",
                "Profiles below are demonstrative and do not certify official compliance.",
              )}
            </p>
          </header>
          <label className="photo-country-search">
            <span>
              {t(locale, "Поиск страны", "Mamlakat qidirish", "Search country")}
            </span>
            <input
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  requirements: event.target.value,
                }))
              }
              placeholder={t(
                locale,
                "Начните вводить название…",
                "Mamlakat nomini kiriting…",
                "Start typing a country…",
              )}
            />
          </label>
          <div className="photo-country-grid">
            {countries
              .filter(
                (country) =>
                  !draft.requirements ||
                  l(L(country[1], country[2], country[3]), locale)
                    .toLowerCase()
                    .includes(draft.requirements.toLowerCase()),
              )
              .map((country) => (
                <button
                  key={country[0]}
                  onClick={() => {
                    setDraft((current) => ({
                      ...current,
                      profileId: "visa",
                      countryId: country[0],
                      requirements: "",
                    }));
                    navigate("/photo-services/upload");
                  }}
                  type="button"
                >
                  <span>{country[0].slice(0, 2).toUpperCase()}</span>
                  <strong>
                    {l(L(country[1], country[2], country[3]), locale)}
                  </strong>
                  <small>
                    {t(
                      locale,
                      "Демо-профиль · проверить источник",
                      "Demo profil · manbani tekshiring",
                      "Demo profile · verify source",
                    )}
                  </small>
                </button>
              ))}
          </div>
        </section>
      ) : null}
      {step === "custom" ? (
        <section className="photo-custom-page">
          <header className="photo-page-heading">
            <span>
              {profile?.id === "full-length"
                ? t(
                    locale,
                    "Фото во весь рост",
                    "To‘liq bo‘y fotosurati",
                    "Full-length photo",
                  )
                : t(
                    locale,
                    "Пользовательский формат",
                    "Shaxsiy format",
                    "Custom format",
                  )}
            </span>
            <h1>
              {t(
                locale,
                "Настройте итоговый формат",
                "Yakuniy formatni sozlang",
                "Configure the final format",
              )}
            </h1>
          </header>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const w = Number(draft.customWidth);
              const h = Number(draft.customHeight);
              if (w >= 20 && w <= 600 && h >= 20 && h <= 900)
                navigate("/photo-services/upload");
            }}
          >
            <div>
              <label>
                {t(locale, "Ширина, мм", "Kenglik, mm", "Width, mm")}
                <input
                  aria-label={t(
                    locale,
                    "Ширина, мм",
                    "Kenglik, mm",
                    "Width, mm",
                  )}
                  min="20"
                  max="600"
                  required
                  type="number"
                  value={draft.customWidth ?? ""}
                  onChange={(e) =>
                    setDraft((c) => ({ ...c, customWidth: e.target.value }))
                  }
                />
              </label>
              <label>
                {t(locale, "Высота, мм", "Balandlik, mm", "Height, mm")}
                <input
                  aria-label={t(
                    locale,
                    "Высота, мм",
                    "Balandlik, mm",
                    "Height, mm",
                  )}
                  min="20"
                  max="900"
                  required
                  type="number"
                  value={draft.customHeight ?? ""}
                  onChange={(e) =>
                    setDraft((c) => ({ ...c, customHeight: e.target.value }))
                  }
                />
              </label>
            </div>
            <label>
              {t(locale, "Цвет фона", "Fon rangi", "Background color")}
              <select
                value={draft.customBackground ?? "white"}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, customBackground: e.target.value }))
                }
              >
                <option value="white">
                  {t(locale, "Белый", "Oq", "White")}
                </option>
                <option value="light">
                  {t(locale, "Светлый", "Och rang", "Light")}
                </option>
                <option value="custom">
                  {t(locale, "Другой", "Boshqa", "Other")}
                </option>
              </select>
            </label>
            <label>
              {t(locale, "Ориентация", "Yo‘nalish", "Orientation")}
              <select
                value={draft.orientation ?? "portrait"}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, orientation: e.target.value }))
                }
              >
                <option value="portrait">
                  {t(locale, "Портретная", "Portret", "Portrait")}
                </option>
                <option value="landscape">
                  {t(locale, "Альбомная", "Albom", "Landscape")}
                </option>
              </select>
            </label>
            <label>
              {t(
                locale,
                "Дополнительные требования",
                "Qo‘shimcha talablar",
                "Additional requirements",
              )}
              <textarea
                maxLength={300}
                value={draft.requirements ?? ""}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, requirements: e.target.value }))
                }
              />
            </label>
            <button type="submit">
              {t(
                locale,
                "Перейти к загрузке",
                "Yuklashga o‘tish",
                "Continue to upload",
              )}
            </button>
          </form>
        </section>
      ) : null}
      {step === "upload" ? (
        <section className="photo-upload-page">
          <header className="photo-page-heading">
            <span>
              {profile
                ? l(profile.title, locale)
                : t(locale, "Фотография", "Fotosurat", "Photo")}
            </span>
            <h1>
              {t(
                locale,
                "Добавьте исходную фотографию",
                "Asl fotosuratni qo‘shing",
                "Add your original photo",
              )}
            </h1>
            <p>
              {t(
                locale,
                "Файл остаётся только в памяти этой вкладки и никуда не отправляется.",
                "Fayl faqat shu sahifa xotirasida qoladi va hech qayerga yuborilmaydi.",
                "The file remains only in this tab memory and is not uploaded anywhere.",
              )}
            </p>
          </header>
          {new URLSearchParams(route.split("?")[1] ?? "").has("recovery") ? (
            <p className="photo-recovery" role="status">
              {t(
                locale,
                "После перезагрузки фотографию нужно выбрать снова. Параметры формата сохранены в текущем сценарии.",
                "Sahifa yangilangandan so‘ng fotosuratni qayta tanlang. Format parametrlari saqlanadi.",
                "After reload, choose the photo again. Format parameters remain in the current flow.",
              )}
            </p>
          ) : null}
          <div className="photo-upload-grid">
            <label>
              <span className="photo-upload-icon">▧</span>
              <strong>
                {t(
                  locale,
                  "Выбрать из галереи",
                  "Galereyadan tanlash",
                  "Choose from gallery",
                )}
              </strong>
              <small>
                {t(
                  locale,
                  "На desktop откроется системный диалог",
                  "Desktopda tizim oynasi ochiladi",
                  "Desktop uses the system file picker",
                )}
              </small>
              <input
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => loadFile(e.target.files?.[0])}
                type="file"
              />
            </label>
            <label>
              <span className="photo-upload-icon">⇧</span>
              <strong>
                {t(locale, "Загрузить файл", "Fayl yuklash", "Upload a file")}
              </strong>
              <small>JPEG · PNG · WebP · 10 MB</small>
              <input
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => loadFile(e.target.files?.[0])}
                type="file"
              />
            </label>
            <button onClick={openCamera} type="button">
              <span className="photo-upload-icon">◉</span>
              <strong>
                {t(
                  locale,
                  "Сделать фотографию",
                  "Yangi suratga olish",
                  "Take a new photo",
                )}
              </strong>
              <small>
                {t(
                  locale,
                  "Потребуется разрешение камеры",
                  "Kamera ruxsati kerak",
                  "Camera permission required",
                )}
              </small>
            </button>
          </div>
          {uploadError ? (
            <p className="photo-error" role="alert">
              {uploadError}
            </p>
          ) : null}
          {cameraError ? (
            <p className="photo-error" role="alert">
              {cameraError}
            </p>
          ) : null}
          {cameraOpen ? (
            <div className="photo-camera">
              <video autoPlay muted playsInline ref={videoRef} />
              <div>
                <button onClick={capture} type="button">
                  {t(locale, "Снять кадр", "Suratga olish", "Capture")}
                </button>
                <button
                  onClick={() => {
                    streamRef.current?.getTracks().forEach((x) => x.stop());
                    setCameraOpen(false);
                  }}
                  type="button"
                >
                  {t(locale, "Закрыть", "Yopish", "Close")}
                </button>
              </div>
            </div>
          ) : null}
          {imageUrl ? (
            <div className="photo-upload-preview">
              <img
                alt={t(
                  locale,
                  "Предпросмотр загруженной фотографии",
                  "Yuklangan fotosurat ko‘rinishi",
                  "Uploaded photo preview",
                )}
                src={imageUrl}
              />
              <div>
                <strong>{imageName}</strong>
                <span>
                  {t(
                    locale,
                    "Локальный предпросмотр готов",
                    "Mahalliy ko‘rinish tayyor",
                    "Local preview is ready",
                  )}
                </span>
              </div>
            </div>
          ) : null}
          <section className="photo-apparel">
            <header>
              <h2>
                {t(
                  locale,
                  "Официальная одежда",
                  "Rasmiy kiyim",
                  "Formal attire",
                )}
              </h2>
              <p>
                {profile?.clothingAllowed
                  ? t(
                      locale,
                      "Необязательная демонстрационная настройка",
                      "Ixtiyoriy namoyish sozlamasi",
                      "Optional demonstration setting",
                    )
                  : t(
                      locale,
                      "Недоступно для этого документного профиля: обработка может нарушить требования.",
                      "Ushbu hujjat profili uchun mavjud emas: ishlov talablarni buzishi mumkin.",
                      "Unavailable for this document profile: editing may violate requirements.",
                    )}
              </p>
            </header>
            <div>
              {(
                [
                  [
                    "tie",
                    "Мужской костюм с галстуком",
                    "Galstukli erkaklar kostyumi",
                    "Men’s suit with tie",
                  ],
                  [
                    "plain",
                    "Мужской костюм без галстука",
                    "Galstuksiz erkaklar kostyumi",
                    "Men’s suit without tie",
                  ],
                  [
                    "female",
                    "Женский деловой костюм",
                    "Ayollar ish kostyumi",
                    "Women’s business suit",
                  ],
                  [
                    "original",
                    "Сохранить исходную одежду",
                    "Asl kiyimni saqlash",
                    "Keep original attire",
                  ],
                ] as const
              ).map(([id, ru, uz, en]) => (
                <button
                  aria-pressed={draft.clothing === id}
                  disabled={!profile?.clothingAllowed && id !== "original"}
                  key={id}
                  onClick={() => setDraft((c) => ({ ...c, clothing: id }))}
                  type="button"
                >
                  <ApparelVisual kind={id} />
                  <strong>{t(locale, ru, uz, en)}</strong>
                </button>
              ))}
            </div>
          </section>
          <button
            className="photo-primary"
            disabled={!imageUrl}
            onClick={() => navigate("/photo-services/processing")}
            type="button"
          >
            {t(
              locale,
              "Начать демонстрационную обработку",
              "Namoyish ishlovini boshlash",
              "Start demonstration processing",
            )}
          </button>
        </section>
      ) : null}
      {step === "processing" ? (
        <section className="photo-processing-page">
          <header className="photo-page-heading">
            <span>
              {t(
                locale,
                "Локальная симуляция",
                "Mahalliy simulyatsiya",
                "Local simulation",
              )}
            </span>
            <h1>
              {t(
                locale,
                "Подготавливаем фотографию",
                "Fotosurat tayyorlanmoqda",
                "Preparing your photo",
              )}
            </h1>
            <p>
              {t(
                locale,
                "Внешний AI не подключён. Изображение не покидает устройство; черты лица не изменяются.",
                "Tashqi AI ulanmagan. Tasvir qurilmadan chiqmaydi; yuz xususiyatlari o‘zgarmaydi.",
                "No external AI is connected. The image stays on-device; facial features are not altered.",
              )}
            </p>
          </header>
          <div className="photo-processing-layout">
            <div className="photo-processing-preview">
              {imageUrl ? <img alt="" src={imageUrl} /> : null}
              <span />
            </div>
            <ol>
              {processLabels.map((label, index) => (
                <li
                  className={
                    index < processIndex
                      ? "done"
                      : index === processIndex
                        ? "active"
                        : ""
                  }
                  key={label}
                >
                  <b>{index < processIndex ? "✓" : index + 1}</b>
                  <span>{label}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}
      {step === "review" ? (
        <section className="photo-review-page">
          <header className="photo-page-heading">
            <span>
              {t(
                locale,
                "Результат симуляции",
                "Simulyatsiya natijasi",
                "Simulation result",
              )}
            </span>
            <h1>
              {t(
                locale,
                "Проверьте фотографию",
                "Fotosuratni tekshiring",
                "Review your photo",
              )}
            </h1>
            <p>
              {t(
                locale,
                "Это визуальный прототип, а не официальная проверка документа.",
                "Bu vizual prototip, rasmiy hujjat tekshiruvi emas.",
                "This is a visual prototype, not an official document compliance check.",
              )}
            </p>
          </header>
          <div className="photo-compare">
            <figure>
              {imageUrl ? <img alt="" src={imageUrl} /> : null}
              <figcaption>
                {t(locale, "Исходное фото", "Asl foto", "Original")}
              </figcaption>
            </figure>
            <figure className="processed">
              {imageUrl ? <img alt="" src={imageUrl} /> : null}
              <figcaption>
                {t(
                  locale,
                  "Демонстрационный результат",
                  "Namoyish natijasi",
                  "Demonstration result",
                )}
              </figcaption>
            </figure>
          </div>
          <div className="photo-check-results">
            <h2>{t(locale, "Параметры", "Parametrlar", "Checks")}</h2>
            {[
              t(locale, "Лицо обнаружено", "Yuz aniqlandi", "Face detected"),
              t(
                locale,
                "Формат кадра подготовлен",
                "Kadr formati tayyor",
                "Frame format prepared",
              ),
              t(
                locale,
                "Фон требует официальной проверки",
                "Fon rasmiy tekshiruvni talab qiladi",
                "Background requires official verification",
              ),
            ].map((x, i) => (
              <p key={x} className={i === 2 ? "warning" : ""}>
                <b>{i === 2 ? "!" : "✓"}</b>
                {x}
              </p>
            ))}
            <small>
              {profile?.source[locale]} · {profile?.checkedAt}
            </small>
          </div>
          <div className="photo-review-actions">
            <button
              onClick={() => navigate("/photo-services/upload")}
              type="button"
            >
              {t(
                locale,
                "Изменить фотографию",
                "Fotosuratni o‘zgartirish",
                "Change photo",
              )}
            </button>
            <button
              onClick={() => {
                setDraft((c) => ({ ...c, approved: true }));
                navigate("/photo-services/package");
              }}
              type="button"
            >
              {t(
                locale,
                "Утвердить фотографию",
                "Fotosuratni tasdiqlash",
                "Approve photo",
              )}
            </button>
          </div>
        </section>
      ) : null}
      {step === "package" ? (
        <section className="photo-package-page">
          <header className="photo-page-heading">
            <span>{t(locale, "Комплектация", "To‘plam", "Package")}</span>
            <h1>
              {t(
                locale,
                "Выберите количество",
                "Miqdorni tanlang",
                "Choose quantity",
              )}
            </h1>
          </header>
          <div className="photo-package-layout">
            <aside>
              {imageUrl ? <img alt="" src={imageUrl} /> : null}
              <strong>{profile?.title[locale]}</strong>
              <span>
                {draft.customWidth || profile?.widthMm}×
                {draft.customHeight || profile?.heightMm} mm
              </span>
            </aside>
            <div>
              <div className="photo-package-options">
                {packages.map((item) => (
                  <button
                    aria-pressed={draft.packageId === item.id}
                    key={item.id}
                    onClick={() =>
                      setDraft((c) => ({ ...c, packageId: item.id }))
                    }
                    type="button"
                  >
                    <strong>
                      {item.count} {t(locale, "шт.", "dona", "prints")}
                    </strong>
                    <span>
                      {item.price.toLocaleString()}{" "}
                      {t(locale, "сум", "so‘m", "UZS")}
                    </span>
                    <small>
                      {t(
                        locale,
                        "Демонстрационный тариф",
                        "Namoyish tarifi",
                        "Demo tariff",
                      )}
                    </small>
                  </button>
                ))}
              </div>
              {profile?.digital ? (
                <label className="photo-digital-option">
                  <input
                    checked={draft.digitalCopy}
                    onChange={(e) =>
                      setDraft((c) => ({ ...c, digitalCopy: e.target.checked }))
                    }
                    type="checkbox"
                  />
                  <span>
                    <strong>
                      {t(
                        locale,
                        "Электронная версия",
                        "Elektron nusxa",
                        "Digital copy",
                      )}
                    </strong>
                    <small>
                      +15 000 {t(locale, "сум", "so‘m", "UZS")} ·{" "}
                      {t(locale, "демо-цена", "demo narx", "demo price")}
                    </small>
                  </span>
                </label>
              ) : null}
              <div className="photo-total">
                <span>{t(locale, "Итого", "Jami", "Total")}</span>
                <strong>
                  {total.toLocaleString()} {t(locale, "сум", "so‘m", "UZS")}
                </strong>
              </div>
              <div className="photo-package-actions">
                <button
                  disabled={!draft.approved}
                  onClick={() => {
                    addToCart(cartItem());
                    navigate("/cart");
                  }}
                  type="button"
                >
                  {t(
                    locale,
                    "Положить в корзину",
                    "Savatga qo‘shish",
                    "Add to cart",
                  )}
                </button>
                <button
                  disabled={!draft.approved}
                  onClick={() => buyNow(cartItem())}
                  type="button"
                >
                  {t(
                    locale,
                    "Купить в один клик",
                    "Bir bosishda sotib olish",
                    "Buy in one click",
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export const idPhotoService = (services: PremiumService[]) =>
  services.find((service) => service.id === "id-photo") ?? services[0]!;
