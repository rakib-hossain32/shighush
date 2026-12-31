# শিঘুষ (Shighush) — Design System

এই ডকুমেন্টটি প্রকল্পের মালিকের স্থায়ী (standing) UI নিয়ম এবং সেগুলো
কোডে যেভাবে বাস্তবায়িত আছে তার একমাত্র রেফারেন্স। নতুন পেজ, ফিচার বা
কম্পোনেন্ট যোগ করার আগে এটি পড়ুন। নিয়ম বদলাতে হলে আগে এই ডকুমেন্ট ও
`components/ui/*`-এর সংশ্লিষ্ট primitive একসাথে বদলান — কোনো পেজে
আলাদা করে স্টাইল "ঠিক" করবেন না।

> **এক লাইনে নিয়ম:** সব কমন কন্ট্রোল shadcn/ui primitive দিয়ে হবে,
> পুরো সাইটে একটাই স্টাইল-ভাষা থাকবে, স্টাইলিং হবে শুধু Tailwind CSS
> দিয়ে, আর কোনো স্টাইল-সংজ্ঞা দুই জায়গায় থাকবে না।

## 1. মালিকের স্থায়ী নিয়ম (standing rules)

1. **shadcn/ui সবসময়।** বাটন, ইনপুট, সিলেক্ট, টেক্সটএরিয়া, চেকবক্স,
   রেডিও, সুইচ, ট্যাব, অ্যাকর্ডিয়ন, ডায়ালগ, ব্যাজ, কার্ড, টেবিল —
   কোনো কমন কন্ট্রোলই raw HTML ট্যাগ (`<button>`, `<input>`,
   `<select>`, `<textarea>` …) দিয়ে হাতে বানানো যাবে না। সবসময়
   `components/ui/`-এর primitive ব্যবহার করুন। নতুন কন্ট্রোল লাগলে
   আগে `components/ui/`-তে primitive যোগ করুন (shadcn/Base UI ভিত্তিক),
   তারপর সেটা ব্যবহার করুন।
2. **একটাই consistent স্টাইল।** Input / Select / Textarea-র border,
   focus outline, shadow হুবহু এক; Button-এর variant গুলো (২–৩ ধরনের
   মূল ব্যবহার: primary / outline / secondary, পাশাপাশি ghost /
   destructive / link) একই স্টাইল-সিস্টেম ভাগ করে; বাকি সব কন্ট্রোলও
   একই ভাষা মেনে চলে। একই কন্ট্রোল দুই পেজে দুই রকম দেখা যাওয়া
   বাগ হিসেবে গণ্য হবে।
3. **Tailwind CSS only।** বাটন/কন্ট্রোলের স্টাইল raw CSS দিয়ে লেখা
   যাবে না। `app/globals.css`-এ থাকবে শুধু design token (রং, shadow,
   font), base layer, keyframe/animation এবং §6-এ বর্ণিত সীমিত
   ব্যতিক্রম। কম্পোনেন্টের স্টাইল থাকবে Tailwind utility class-এ,
   primitive-এর ভেতরে।
4. **কোনো duplicated style definition নয়।** একই স্টাইল একাধিক জায়গায়
   কপি করা যাবে না — একটি shared component/variant সংজ্ঞায়িত করুন এবং
   সর্বত্র সেটাই reuse করুন। পেজ-স্তরে `className` override দিয়ে
   primitive-এর border/shadow/focus বদলানো যাবে না; layout-সংক্রান্ত
   class (`w-full`, `mt-4`, `justify-between` জাতীয়) ঠিক আছে।
5. **সততার নীতি ডিজাইনেও প্রযোজ্য** (README দেখুন): অনুমানভিত্তিক
   সংখ্যা, ভুয়া "live" পরিসংখ্যান বা যাচাইহীন দাবি UI-তে নয়; backend
   না পেলে স্পষ্ট Bengali error/empty state।

## 2. Design identity ও token

Neo-brutalist "civic dossier" পরিচয়। সব token `app/globals.css`-এ
সংজ্ঞায়িত; কম্পোনেন্টে hex রং হার্ডকোড না করে token-ভিত্তিক Tailwind
class (`bg-primary`, `text-foreground`, `border-foreground` …)
ব্যবহার করুন, যাতে dark mode নিজে থেকেই কাজ করে।

| Token | Light | ভূমিকা |
|---|---|---|
| `--background` | paper `#f7f3e9` | পেজের পটভূমি |
| `--foreground` | ink `#10221e` | লেখা, 2px border, hard shadow-র রং |
| `--primary` | vermillion `#e95132` | প্রধান action, active state |
| `--primary-foreground` | `#ffffff` | primary-র ওপরের লেখা |
| `--secondary` / `--muted` | sand `#ece3ce` | secondary surface, hover |
| `--destructive` | `#b3231b` | বিপজ্জনক action, invalid border (primary থেকে আলাদা, contrast-এর জন্য) |
| `--ring` | `var(--foreground)` | focus outline-এর রং |
| `--border` / `--input` | ink-এর 20% / 35% mix | হালকা divider (কন্ট্রোলের border নয়) |

Dark mode-এ একই token গুলো ink/paper উল্টে যায় (`--primary` হয়
`#f96a4a`); primitive গুলো token ব্যবহার করে বলে আলাদা dark variant
লাগে না।

**Hard shadow scale** (একমাত্র shadow ভাষা; soft/blur shadow নয়):

| Utility | মান | ব্যবহার |
|---|---|---|
| `shadow-hard-sm` | `2px 2px 0 var(--foreground)` | Button, Card, Badge-ঘেঁষা surface, TabsList, Accordion |
| `shadow-hard` | `4px 4px 0 var(--foreground)` | SelectContent, hover-এ উঠে-আসা Card |
| `shadow-hard-lg` | `6px 6px 0 var(--foreground)` | Dialog / AlertDialog surface |

Font: Hind Siliguri (Bengali), Manrope (Latin), IBM Plex Mono
(`app/layout.tsx`-এ লোড হয়)।

## 3. একটাই কন্ট্রোল-ভাষা (shared control language)

সব কন্ট্রোলের অভিন্ন ভিত্তি — এটাই "one consistent style"-এর সংজ্ঞা:

- **আকৃতি:** `rounded-none` (একমাত্র ব্যতিক্রম RadioGroupItem-এর
  `rounded-full`, যাতে checkbox থেকে আলাদা পড়া যায়)।
- **Border:** `border-2 border-foreground`।
- **Focus:** কখনো ring নয় — সবসময়
  `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`
  (strip-এর ভেতরের trigger-এ `-outline-offset-2`, যাতে outline
  border-এর বাইরে না যায়)। `outline-none` শুধু base state-এ,
  focus-visible-এ outline ফিরে আসে।
- **Invalid:** `aria-invalid:border-destructive`।
- **Disabled:** `disabled:opacity-50` (+ প্রযোজ্য ক্ষেত্রে
  `disabled:cursor-not-allowed` / `disabled:pointer-events-none`)।
- **উচ্চতা:** default কন্ট্রোল `h-11` — Button, Input ও SelectTrigger
  একই লাইনে বসে। ছোট স্কেল `h-9` (sm), `h-8` (xs); বড় `h-12` (lg)।
- **লেখা:** কন্ট্রোলে `font-bold` (Button/Tabs) বা `font-medium`
  (Input/Select/Textarea), placeholder `placeholder:text-muted-foreground`।

### 3.1 Input / Select / Textarea — হুবহু এক স্টাইল

তিনটিরই border/outline/shadow-আচরণ এক; পার্থক্য শুধু আকার ও ভেতরের
সাজে। কোনোটিতেই নিজস্ব shadow নেই (shadow শুধু Button/Card-জাতীয়
"চাপ দেওয়া যায়" surface-এ)।

| বৈশিষ্ট্য | Input (`ui/input.tsx`) | SelectTrigger (`ui/select.tsx`) | Textarea (`ui/textarea.tsx`) |
|---|---|---|---|
| উচ্চতা | `h-11` | `h-11` (sm `h-9`, lg `h-12`) | `min-h-24`, `field-sizing-content` |
| Border | `border-2 border-foreground` | একই | একই |
| Radius | `rounded-none` | একই | একই |
| Background | `bg-background` | একই | একই |
| Padding | `px-3 py-2` | `py-2 pr-2 pl-2.5` | `px-3 py-2` |
| লেখা | `text-base md:text-sm font-medium` | `text-sm font-medium` | `text-base md:text-sm font-medium` |
| Focus | `outline-2 outline-offset-2 outline-ring` | একই | একই |
| Invalid | `aria-invalid:border-destructive` | একই | একই |
| Disabled | `bg-input/50 opacity-50 cursor-not-allowed` | `opacity-50 cursor-not-allowed` | Input-এর মতোই |

Select-এর dropdown surface (`SelectContent`)-ও একই ভাষায়:
`rounded-none border-2 border-foreground bg-card shadow-hard`।

### 3.2 Button — variant ও size

`components/ui/button.tsx`-এর `buttonVariants` (cva) একমাত্র সংজ্ঞা।
ভিত্তি: `rounded-none border-2 border-foreground shadow-hard-sm
text-sm font-bold`, hover/active-এ বাটন তার hard shadow-র ভেতরে
"ঢুকে" যায় (`hover:translate-x-0.5 hover:translate-y-0.5
hover:shadow-none`)। `ghost` ও `link` toolbar/লেখার ভেতরে বসার জন্য
border/shadow থেকে ছাড় পায় — এটাই একমাত্র ছাড়।

| Variant | ব্যবহার | স্টাইল |
|---|---|---|
| `default` | প্রধান action (প্রতি view-তে সাধারণত একটি) | `bg-primary text-primary-foreground` |
| `outline` | দ্বিতীয় action, বাতিল/ফিরে যাওয়া | `bg-background text-foreground hover:bg-muted` |
| `secondary` | নরম/সহায়ক action | `bg-secondary text-secondary-foreground` |
| `ghost` | toolbar, icon action, মেনু | border/shadow ছাড়া, `hover:bg-muted` |
| `destructive` | মুছে ফেলা/অপরিবর্তনীয় action | `bg-destructive text-destructive-foreground` |
| `link` | লেখার ভেতরের লিংক-আকৃতির action | border/shadow ছাড়া, `text-primary hover:underline` |

| Size | উচ্চতা | Padding / লেখা | Icon size |
|---|---|---|---|
| `xs` | `h-8` | `px-2.5`, `text-xs` | `icon-xs` = `size-8` |
| `sm` | `h-9` | `px-3`, `text-sm` | `icon-sm` = `size-9` |
| `default` | `h-11` (= Input/SelectTrigger) | `px-4`, `text-sm` | `icon` = `size-11` |
| `lg` | `h-12` | `px-5`, `text-base` | `icon-lg` = `size-12` |

লিংক হিসেবে বাটন লাগলে raw `<a>`-তে class কপি না করে
`<Button asChild><Link … /></Button>` ব্যবহার করুন।

### 3.3 বাকি কন্ট্রোলও একই ভাষায়

- **Checkbox** (`ui/checkbox.tsx`): `size-5 rounded-none border-2
  border-foreground`, checked হলে `bg-primary` + সাদা tick, একই
  outline-2 focus। react-hook-form `register()`-এর জন্য native input
  ভিত্তিক — কিন্তু সবসময় এই primitive দিয়েই।
- **Badge** (`ui/badge.tsx`): `min-h-6 rounded-none border-2
  border-foreground px-2 py-0.5 text-xs font-bold`; variant
  `default / secondary / destructive / outline / ghost / link`
  (Button-এর নামকরণের সঙ্গে মিলিয়ে)।
- **Card** (`ui/card.tsx`): `rounded-none border-2 border-foreground
  bg-card shadow-hard-sm`, size `default | sm`।
- **Label, Table, Dialog, Sheet, DropdownMenu, Popover, Tooltip,
  Breadcrumb, Separator, Skeleton, Avatar, Calendar, Collapsible,
  Alert, Sidebar** — সবই `components/ui/`-তে, একই border/outline/
  shadow ভাষায়। Status দেখাতে `ui/status-badge.tsx` ব্যবহার করুন,
  পেজে নিজে রং বানাবেন না।

## 4. নতুন primitive (এই দফায় যোগ হয়েছে)

নিচের primitive গুলো আগে ছিল না — পেজগুলো এগুলোর বদলে raw HTML/
হাতে-বানানো কন্ট্রোল ব্যবহার করত। এখন থেকে এগুলোই একমাত্র উপায়:

| Primitive | ফাইল | Export | মূল স্টাইল / নোট |
|---|---|---|---|
| Tabs | `components/ui/tabs.tsx` | `Tabs, TabsList, TabsTrigger, TabsContent` | একটানা bordered strip: `h-11 border-2 border-foreground shadow-hard-sm`, trigger গুলো 2px rule দিয়ে ভাগ করা, active trigger `bg-primary text-primary-foreground` |
| RadioGroup | `components/ui/radio-group.tsx` | `RadioGroup, RadioGroupItem` | `size-5 rounded-full border-2 border-foreground`, chosen হলে `bg-primary` + ভেতরে সাদা dot; Checkbox থেকে আকৃতিতে আলাদা |
| Accordion | `components/ui/accordion.tsx` | `Accordion, AccordionItem, AccordionTrigger, AccordionContent` | একটাই bordered block: `border-2 border-foreground bg-card shadow-hard-sm`, item-এর মাঝে 2px rule, trigger `px-4 py-4 text-sm font-bold` |
| Progress | `components/ui/progress.tsx` | `Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue` | `h-4 rounded-none border-2 border-foreground bg-muted` track, `bg-primary` fill; `value` 0–100, বাদ দিলে/`null` হলে indeterminate |
| Switch | `components/ui/switch.tsx` | `Switch` | square track `border-2 border-foreground`, on হলে `bg-primary`; size `default` (`h-6 w-11`) / `sm` (`h-5 w-9`); hidden native input form value বহন করে |
| AlertDialog | `components/ui/alert-dialog.tsx` | `AlertDialog, AlertDialogTrigger, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel` | Dialog-এর একই surface (`border-2 border-foreground shadow-hard-lg`) কিন্তু বাইরে click করে বন্ধ হয় না — নিশ্চিতকরণের জন্য। Action/Cancel ভেতরে `Button` primitive render করে (Action default variant `default`, Cancel default `outline`) |
| Pagination | `components/pagination.tsx` | `Pagination` | Link-ভিত্তিক, client JS নেই — প্রতিটি পৃষ্ঠা আসল URL (shareable, crawlable, back-button ঠিক থাকে)। Current page `bg-primary … shadow-hard-sm`, বাকি পৃষ্ঠা/আগের-পরের একই border-2 ভাষায়, Bengali সংখ্যা (`formatBnNumber`)। `meta` + `basePath` + বর্তমান `params` নেয়; filter/search param অক্ষত রেখে শুধু `page` বদলায় |

Pagination ইচ্ছাকৃতভাবে `components/ui/`-তে নয়: এটি Base UI
primitive নয়, সার্ভার-রেন্ডার হওয়া link তালিকা — তবে স্টাইল-ভাষা ও
"একটাই shared component" নিয়ম একইভাবে প্রযোজ্য। তালিকার পেজে
নিজে পৃষ্ঠা-নম্বর বানাবেন না, এই component-ই ব্যবহার করুন।
(`components/ui/pagination.tsx` হলো shadcn-এর নিচের স্তরের primitive;
পেজ থেকে সরাসরি সেটি নয়, সবসময় `components/pagination.tsx` ব্যবহার
করুন — filter param অক্ষত রাখার দায়িত্ব ওই wrapper-এর।)

`components/ui/`-তে আরও আছে: `icon-sprite`, `kbd`, `sonner`
(toast host), `typography`, `status-badge` — এগুলোও একই token/ভাষা
মানে; নতুন করে সমতুল্য কিছু বানাবেন না। Shared `SearchInput` থাকে
`components/sections/shared/section-primitives.tsx`-এ।

## 5. নতুন ডেটা surface: people list ও map aggregation

ডিজাইন-নিয়মের পাশাপাশি এই দফায় দুটি ডেটা-ঘাটতি পূরণ হয়েছে; দুটোই
"সততার নীতি" মেনে চলে — কোনোটিতেই client-side অনুমান/কাটছাঁট নেই।

### 5.1 Public people list — `/people`

- পেজ: `app/(public)/people/page.tsx` (+ `loading.tsx`), detail আগের
  মতোই `app/(public)/people/[slug]/page.tsx`।
- ডেটা: `getPeople({ page, limit, search })`
  (`services/people/people.service.ts`) → backend `GET people`।
  কোনো session পাঠানো হয় না, তাই এটি কখনো staff registry view-তে
  প্রসারিত হতে পারে না; backend non-admin-এর জন্য published-only
  জোর করে এবং frontend-এর `adaptPerson` fail-closed ভাবে আবার যাচাই
  করে। Public params-এ ইচ্ছাকৃতভাবে `visibility` filter নেই —
  endpoint যা পারে না, UI তা প্রতিশ্রুতি দেয় না।
- সংবেদনশীলতা: নাম moderator-approved হলেও directory search index-এর
  বাইরে থাকে (`index: false` metadata); নাম গোপন রেকর্ডে "নাম গোপন"
  badge, detail লিংক শুধু নাম প্রকাশযোগ্য ও slug থাকলেই।
- UI: Card + Badge + Input (search) + shared `Pagination` — সবই
  উপরের primitive দিয়ে; backend না পেলে Bengali error state, ভুয়া
  তালিকা নয়।

### 5.2 Map aggregation — `GET statistics/areas`

- আগে `/map` পেজ `getReports({ limit: 100 })` এনে client-এ গুনত —
  ফলে প্রতিটি এলাকার সংখ্যা সর্বশেষ ১০০টি রিপোর্টে আটকে থাকত এবং
  পরিমাণ বাড়লে নীরবে undercount হতো।
- এখন: `getAreaStatistics({ period? })`
  (`services/statistics/statistics.service.ts`) → backend
  `GET statistics/areas` — সব published রিপোর্টের ওপর server-side
  per-area aggregate (union/municipality slug অনুযায়ী `total`, ঐচ্ছিক
  `byStatus` / `byCategory` / `topCategory` / `verifiedCount` /
  `totalAmount`)। Public, session ছাড়া, অন্যান্য public statistics-এর
  মতো cached (`revalidate: 300`)।
- Parser সব যুক্তিসংগত envelope গ্রহণ করে (`data: [rows]`,
  `data: { areas|byArea|items }`, bare array) এবং অজানা status row
  ফেলে দেয় — render করে না। Grand total backend না দিলে row গুলোর
  যোগফল।
- Backend না পেলে `/map` Bengali error state দেখায় — "সব এলাকায় শূন্য
  রিপোর্ট" বলে ভান করে না। কোনো client-side fallback aggregate নেই
  (`services/map/` আর নেই); সংখ্যার একমাত্র উৎস backend aggregate।

## 6. ব্যতিক্রম: home hero section

Home hero (`components/sections/home/hero-section.tsx`) এই সিস্টেমের
একমাত্র সচেতন ব্যতিক্রম, এবং ব্যতিক্রমটি সীমিত:

- Hero-র প্রধান CTA ও search trigger `Button` primitive নয় — এগুলো
  `app/globals.css`-এর `.hero-cta` / `.hero-search` class ব্যবহার করে
  (বড় editorial আকার: `min-height: 52px`, sm-এ `56px`, underline-
  আকৃতির search trigger)। Hero-র evidence-board চিত্র, grid texture,
  reveal animation-ও bespoke — এটি পেজের "প্রচ্ছদ", কমন কন্ট্রোল নয়।
  একই সীমার মধ্যে hero-র ভেতরের evidence-board slip ও workflow-step
  বাটনগুলোও bespoke (`.report-sheet`, `.privacy-slip`,
  `.attachment-slip`, `.verification-slip`, `.wf-step`) — এগুলো শুধু
  hero-র চিত্র-অংশ, অন্য কোথাও এই প্যাটার্ন কপি করা যাবে না।
- এই ব্যতিক্রম শুধু hero-র ভেতরেই প্রযোজ্য। `.hero-cta` /
  `.hero-search` অন্য কোনো পেজে ব্যবহার করা যাবে না, এবং hero-র
  বাইরে কোনো বাটন raw CSS দিয়ে বানানো যাবে না। Hero-র ভেতরের
  dialog/form কন্ট্রোলগুলোও সাধারণ নিয়ম মেনে primitive দিয়েই হবে।
- Hero বদলালে এই ব্যতিক্রমের পরিধি বাড়াবেন না; সম্ভব হলে কমান।

একইভাবে `app/globals.css`-এ থাকা token, base layer, keyframe
(`reveal`, `enter`, `dialog-enter` …) ও `.page-width` layout utility
raw CSS-নিষেধাজ্ঞার আওতায় পড়ে না — নিষেধাজ্ঞা কমন কন্ট্রোলের
স্টাইলের ওপর।

## 7. নতুন কাজের checklist

- [ ] কমন কন্ট্রোল? → `components/ui/` primitive (না থাকলে আগে
      সেখানে যোগ করুন, shadcn/Base UI ভিত্তিক, §3-এর ভাষায়)।
- [ ] স্টাইল শুধু Tailwind utility দিয়ে, primitive-এর ভেতরে;
      পেজে border/shadow/focus override নয়।
- [ ] একই স্টাইল আগে কোথাও আছে? → reuse করুন, কপি নয়।
- [ ] Button variant/size §3.2-এর টেবিল থেকে; প্রতি view-তে একটি
      প্রধান (`default`) action।
- [ ] Input/Select/Textarea পাশাপাশি বসলে উচ্চতা মিলছে (`h-11`)
      এবং focus outline একই রকম দেখাচ্ছে।
- [ ] তালিকা হলে shared `Pagination`; নিশ্চিতকরণ হলে `AlertDialog`;
      ধাপ/অগ্রগতি হলে `Progress`; পছন্দের তালিকা হলে `RadioGroup`
      বা `Select` — হাতে-বানানো বিকল্প নয়।
- [ ] সংখ্যা/পরিসংখ্যান backend aggregate থেকে; না পেলে Bengali
      error/empty state, অনুমান নয়।
- [ ] Light ও dark — দুই mode-এই দেখে নিন (token ব্যবহার করলে
      নিজে থেকেই ঠিক থাকার কথা)।
