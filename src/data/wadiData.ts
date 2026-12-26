export type SaltLevel = '5' | '7.5' | '10';
export type AromaStatus = 'Khas' | 'Menyengat' | 'Busuk';

export interface AromaRasaEntry {
  aroma: string;
  rasa: string;
  status: AromaStatus;
}

export interface LabHari7Entry {
  pH: number;
  airPersen: number;
  proteinPersen: number;
  lemakPersen: number;
  garamPersen: number;
  bakteriAsamLaktatPerGram: string;
  kapsul: number;
}

export interface OfficialWadiData {
  ujiAromaRasa: Record<SaltLevel, Record<string, AromaRasaEntry>>;
  laboratoriumHari7: Record<'segar' | SaltLevel, LabHari7Entry>;
  rekomendasiPeneliti: {
    garamPersen: number;
    hari: number;
  };
}

/**
 * Data resmi percobaan — jangan diubah atau ditambah dengan rumus.
 */
export const DATA_WADI_RESMI: OfficialWadiData = {
  ujiAromaRasa: {
    '5': {
      '7': { aroma: 'Khas beras dan ikan', rasa: 'Agak asin', status: 'Khas' },
      '8': { aroma: 'Khas beras dan ikan', rasa: 'Asin', status: 'Khas' },
      '9': { aroma: 'Menyengat busuk ikan', rasa: 'Asin', status: 'Busuk' },
      '10': { aroma: 'Menyengat busuk ikan', rasa: 'Asin dan asam', status: 'Busuk' },
    },
    '7.5': {
      '7': { aroma: 'Khas beras dan ikan', rasa: 'Asin', status: 'Khas' },
      '8': { aroma: 'Khas beras dan ikan menyengat', rasa: 'Asin', status: 'Menyengat' },
      '9': { aroma: 'Menyengat ikan', rasa: 'Sangat asin', status: 'Menyengat' },
      '10': { aroma: 'Menyengat busuk ikan', rasa: 'Asin dan asam', status: 'Busuk' },
    },
    '10': {
      '7': { aroma: 'Khas beras dan ikan', rasa: 'Sangat asin', status: 'Khas' },
      '8': { aroma: 'Khas menyengat ikan fermentasi', rasa: 'Sangat asin', status: 'Menyengat' },
      '9': { aroma: 'Menyengat ikan', rasa: 'Sangat asin', status: 'Menyengat' },
      '10': { aroma: 'Menyengat busuk ikan', rasa: 'Sangat asin dan asam', status: 'Busuk' },
    },
  },
  laboratoriumHari7: {
    segar: {
      pH: 5.83,
      airPersen: 82.66,
      proteinPersen: 7.84,
      lemakPersen: 4.9,
      garamPersen: 0.22,
      bakteriAsamLaktatPerGram: 'sekitar 12 ribu',
      kapsul: 0,
    },
    '5': {
      pH: 4.47,
      airPersen: 69.13,
      proteinPersen: 15.78,
      lemakPersen: 6.99,
      garamPersen: 5.79,
      bakteriAsamLaktatPerGram: 'sekitar 112 juta',
      kapsul: 112,
    },
    '7.5': {
      pH: 4.33,
      airPersen: 60.67,
      proteinPersen: 17.27,
      lemakPersen: 7.74,
      garamPersen: 6.11,
      bakteriAsamLaktatPerGram: 'sekitar 54 juta',
      kapsul: 54,
    },
    '10': {
      pH: 3.97,
      airPersen: 57.23,
      proteinPersen: 16.09,
      lemakPersen: 6.99,
      garamPersen: 6.67,
      bakteriAsamLaktatPerGram: 'sekitar 13 juta',
      kapsul: 13,
    },
  },
  rekomendasiPeneliti: {
    garamPersen: 7.5,
    hari: 7,
  },
};

export const SALT_LEVELS: SaltLevel[] = ['5', '7.5', '10'];

export const CATATAN_PH_WAJIB =
  'pH ketiga wadi hampir setara. Menurut peneliti, bedanya tidak nyata. Perbedaan yang jelas adalah antara wadi dan ikan segar.';

export const PERINGATAN_SIMULASI =
  'Ini simulasi. Jangan mencoba sendiri tanpa pendamping dewasa. Wadi dimasak dulu sebelum dimakan.';

export const LABEL_ILUSTRASI_MIKRO = 'Ilustrasi proses, bukan hasil pengukuran';

export const TEKS_HARI_1_6 = 'Belum ada data pengukuran pada hari ini';

export const TEKS_HARI_8_10 = 'Bakteri dan pH hanya diukur pada hari ke-7';

export interface GlossaryEntry {
  term: string;
  patterns: string[];
  definition: string;
}

export const GLOSARIUM: GlossaryEntry[] = [
  {
    term: 'Bioteknologi konvensional',
    patterns: ['bioteknologi konvensional'],
    definition: 'Pemanfaatan makhluk hidup untuk membuat produk tanpa mengubah gennya.',
  },
  {
    term: 'Fermentasi',
    patterns: ['fermentasi'],
    definition: 'Penguraian zat makanan oleh mikroba yang menghasilkan zat baru, misalnya asam.',
  },
  {
    term: 'Bakteri asam laktat',
    patterns: ['bakteri asam laktat'],
    definition: 'Kelompok bakteri yang mengubah gula menjadi asam laktat.',
  },
  {
    term: 'Osmosis',
    patterns: ['osmosis'],
    definition: 'Perpindahan air melewati membran sel menuju larutan yang lebih pekat.',
  },
  {
    term: 'pH',
    patterns: ['pH'],
    definition: 'Ukuran keasaman. Makin kecil angkanya, makin asam.',
  },
  {
    term: 'Samu',
    patterns: ['samu'],
    definition: 'Beras sangrai yang dihaluskan.',
  },
];

export const FAKTA_BUDAYA: string[] = [
  'Wadi adalah ikan fermentasi dari Kalimantan yang dibuat masyarakat Dayak dan Banjar.',
  'Bahan utamanya ikan air tawar, garam, dan samu. Selain patin, orang memakai jelawat, papuyu, gabus, baung, atau gurami.',
  'Samu dibuat dari beras atau ketan yang disangrai lalu dihaluskan. Di beberapa tulisan disebut juga lamu atau lumu.',
  'Wadah lama berupa guci tanah liat. Sekarang banyak yang memakai toples.',
  'Setiap keluarga bisa punya takaran dan lama simpan yang berbeda. Data di aplikasi ini berasal dari satu penelitian.',
];

export interface SumbersEntry {
  nomor: number;
  sitasi: string;
  doi?: string;
  keterangan: string;
}

export const DAFTAR_SUMBER: SumbersEntry[] = [
  {
    nomor: 1,
    sitasi: 'Waty, Purwijantiningsih, dan Pranata, 2019, Biota 4(1): 24-32',
    doi: 'doi.org/10.24002/biota.v4i1.2364',
    keterangan: 'sumber semua angka percobaan',
  },
  {
    nomor: 2,
    sitasi: 'Silvita dkk., 2025, Jurnal Penelitian Pendidikan IPA 11(12): 261-268',
    doi: 'doi.org/10.29303/jppipa.v11i12.12413',
    keterangan: 'sumber penjelasan tahapan',
  },
  {
    nomor: 3,
    sitasi: 'Lenlioni dkk., 2025, Kahayan: Jurnal Pengabdian Kepada Masyarakat 2(1): 30-39',
    keterangan: 'sumber bahan dan jenis ikan',
  },
];

export interface KitchenStepInfo {
  step: number;
  title: string;
  actionLabel: string;
  dragHint: string;
  science: string;
}

export const LANGKAH_DAPUR: KitchenStepInfo[] = [
  {
    step: 1,
    title: 'Cuci ikan',
    actionLabel: 'Cuci ikan patin',
    dragHint: 'Seret potongan patin 500 gram ke baskom air, atau ketuk tombol.',
    science: 'Mencuci mengurangi kotoran dan mikroba di permukaan ikan.',
  },
  {
    step: 2,
    title: 'Garami',
    actionLabel: 'Taburkan garam',
    dragHint: 'Pilih takaran garam untuk ikan 500 gram, lalu taburkan.',
    science: 'Garam menahan pertumbuhan mikroba pembusuk.',
  },
  {
    step: 3,
    title: 'Diamkan 24 jam',
    actionLabel: 'Putar jarum jam 24 jam',
    dragHint: 'Putar jarum jam (geser melingkar) atau ketuk tombol untuk melewati 24 jam.',
    science: 'Air keluar dari daging ikan karena osmosis.',
  },
  {
    step: 4,
    title: 'Bilas dan tiriskan 15 menit',
    actionLabel: 'Bilas dan tiriskan',
    dragHint: 'Seret ikan ke atas rak tirisan, atau ketuk tombol.',
    science: 'Garam berlebih dibuang karena bisa menghambat bakteri baik.',
  },
  {
    step: 5,
    title: 'Buat samu',
    actionLabel: 'Sangrai beras',
    dragHint: 'Ketuk wajan untuk menyangrai beras, lalu ketuk lumpang untuk menumbuk.',
    science: 'Samu adalah beras sangrai yang dihaluskan. Samu menjadi sumber karbohidrat bagi bakteri asam laktat.',
  },
  {
    step: 6,
    title: 'Balur dan tutup',
    actionLabel: 'Balur 50 g samu',
    dragHint: 'Balurkan 50 g samu, masukkan ke toples, lalu putar tutupnya.',
    science: 'Wadah tertutup rapat mendukung kerja bakteri asam laktat dan mencegah pencemaran.',
  },
];

export type QuizOptionKey = 'A' | 'B' | 'C' | 'D';

export interface QuizQuestion {
  id: number;
  question: string;
  options: { key: QuizOptionKey; text: string }[];
  correctKey: QuizOptionKey;
  explanation: string;
  relatedBabak: 1 | 2 | 3;
  relatedLabel: string;
}

export const SOAL_KUIS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Mengapa pembuatan wadi termasuk bioteknologi konvensional?',
    options: [
      { key: 'A', text: 'Karena gen bakterinya diubah di laboratorium' },
      { key: 'B', text: 'Karena memanfaatkan mikroorganisme tanpa mengubah gennya' },
      { key: 'C', text: 'Karena memakai mesin modern' },
      { key: 'D', text: 'Karena ikannya dibekukan' },
    ],
    correctKey: 'B',
    explanation: 'Bakteri asam laktat bekerja secara alami. Manusia hanya mengatur kondisinya.',
    relatedBabak: 2,
    relatedLabel: 'Babak 2 · Masuk ke Dalam Toples',
  },
  {
    id: 2,
    question: 'Setelah digarami 24 jam, air keluar dari daging ikan. Peristiwa ini disebut ...',
    options: [
      { key: 'A', text: 'osmosis' },
      { key: 'B', text: 'fotosintesis' },
      { key: 'C', text: 'pembekuan' },
      { key: 'D', text: 'pembakaran' },
    ],
    correctKey: 'A',
    explanation: 'Larutan garam di luar lebih pekat, sehingga air bergerak keluar melewati membran sel.',
    relatedBabak: 1,
    relatedLabel: 'Babak 1 · Dapur Wadi',
  },
  {
    id: 3,
    question: 'Apa fungsi samu bagi bakteri asam laktat?',
    options: [
      { key: 'A', text: 'Membunuh bakteri' },
      { key: 'B', text: 'Memberi warna saja' },
      { key: 'C', text: 'Menjadi sumber karbohidrat' },
      { key: 'D', text: 'Menambah udara di dalam toples' },
    ],
    correctKey: 'C',
    explanation: 'Bakteri asam laktat memerlukan karbohidrat sebagai sumber energi.',
    relatedBabak: 2,
    relatedLabel: 'Babak 2 · Masuk ke Dalam Toples',
  },
  {
    id: 4,
    question: 'pH ikan segar 5,83, sedangkan pH wadi garam 7,5% pada hari ke-7 adalah 4,33. Apa penyebab utama turunnya pH?',
    options: [
      { key: 'A', text: 'Sisa air bilasan' },
      { key: 'B', text: 'Garam berubah menjadi gula' },
      { key: 'C', text: 'Toples terbuat dari kaca' },
      { key: 'D', text: 'Bakteri menghasilkan asam laktat' },
    ],
    correctKey: 'D',
    explanation: 'Asam laktat membuat lingkungan lebih asam, sehingga pH turun.',
    relatedBabak: 2,
    relatedLabel: 'Babak 2 · Masuk ke Dalam Toples',
  },
  {
    id: 5,
    question: 'Data hari ke-7: garam 5% berisi 112 juta bakteri asam laktat per gram, garam 7,5% berisi 54 juta, dan garam 10% berisi 13 juta. Apa kesimpulannya?',
    options: [
      { key: 'A', text: 'Makin tinggi kadar garam, makin sedikit bakteri asam laktat' },
      { key: 'B', text: 'Makin tinggi kadar garam, makin banyak bakteri asam laktat' },
      { key: 'C', text: 'Kadar garam tidak berhubungan dengan jumlah bakteri' },
      { key: 'D', text: 'Bakteri asam laktat tidak bisa hidup di tempat bergaram' },
    ],
    correctKey: 'A',
    explanation: 'Garam mengurangi air yang tersedia bagi bakteri. Bakteri asam laktat tetap hidup, tetapi jumlahnya lebih sedikit.',
    relatedBabak: 3,
    relatedLabel: 'Babak 3 · Ruang Riset',
  },
  {
    id: 6,
    question: 'Rani punya 500 gram ikan dan ingin memakai garam 7,5%. Berapa garam yang ditimbang?',
    options: [
      { key: 'A', text: '7,5 gram' },
      { key: 'B', text: '37,5 gram' },
      { key: 'C', text: '50 gram' },
      { key: 'D', text: '75 gram' },
    ],
    correctKey: 'B',
    explanation: '7,5% × 500 gram = 37,5 gram.',
    relatedBabak: 1,
    relatedLabel: 'Babak 1 · Dapur Wadi',
  },
  {
    id: 7,
    question: 'Menurut data, bagaimana aroma wadi garam 5% pada hari ke-9?',
    options: [
      { key: 'A', text: 'Khas beras dan ikan' },
      { key: 'B', text: 'Tidak berbau' },
      { key: 'C', text: 'Menyengat busuk ikan' },
      { key: 'D', text: 'Harum gula' },
    ],
    correctKey: 'C',
    explanation: 'Garam 5% paling dulu berbau busuk, sedangkan garam 7,5% dan 10% baru berbau busuk pada hari ke-10.',
    relatedBabak: 3,
    relatedLabel: 'Babak 3 · Ruang Riset',
  },
  {
    id: 8,
    question: 'Bakteri asam laktat paling banyak ada di garam 5%. Mengapa peneliti tetap memilih garam 7,5% pada hari ke-7?',
    options: [
      { key: 'A', text: 'Karena garam 7,5% paling murah' },
      { key: 'B', text: 'Karena garam 7,5% tidak mengandung bakteri' },
      { key: 'C', text: 'Karena garam 7,5% paling asin' },
      { key: 'D', text: 'Karena hasilnya paling seimbang: proteinnya tertinggi, tidak seasin garam 10%, dan lebih lambat busuk daripada garam 5%' },
    ],
    correctKey: 'D',
    explanation: 'Keputusan ilmiah mempertimbangkan beberapa data sekaligus, bukan satu angka saja.',
    relatedBabak: 3,
    relatedLabel: 'Babak 3 · Ruang Riset',
  },
];

export const ALASAN_KEPUTUSAN: string[] = [
  'aromanya masih khas',
  'rasanya tidak terlalu asin',
  'proteinnya tinggi',
  'bakterinya banyak',
];

export interface ResearchChartMetric {
  key: 'pH' | 'airPersen' | 'proteinPersen' | 'lemakPersen' | 'garamPersen';
  label: string;
  unit: string;
  maxValue: number;
  note?: string;
}

export const METRIK_GRAFIK_3D: ResearchChartMetric[] = [
  {
    key: 'pH',
    label: 'pH',
    unit: '',
    maxValue: 7,
    note: CATATAN_PH_WAJIB,
  },
  {
    key: 'airPersen',
    label: 'Kadar air',
    unit: '%',
    maxValue: 100,
  },
  {
    key: 'proteinPersen',
    label: 'Protein',
    unit: '%',
    maxValue: 20,
  },
  {
    key: 'lemakPersen',
    label: 'Lemak',
    unit: '%',
    maxValue: 10,
  },
  {
    key: 'garamPersen',
    label: 'Kadar garam',
    unit: '%',
    maxValue: 8,
  },
];
