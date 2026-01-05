
const riddles = [
  { question: "Gahi akong lawas, pero dili ko bato.", choices: ["Saging", "Niyog", "Tinapay"], answer: "Niyog" },
  { question: "Balay nga walay pultahan ug bintana.", choices: ["Itlog", "Baso", "Kaldero"], answer: "Itlog" },
  { question: "Gagmay nga sundalo, nagbarog sa kampo.", choices: ["Humay", "Lubi", "Kamatis"], answer: "Humay" },
  { question: "Taas akong liog, pero dili ko makasulti.", choices: ["Giraffe", "Saging", "Payong"], answer: "Giraffe" },
  { question: "Kung imong ablihan, maghatag kahayag; kung imo sirhan, mawala.", choices: ["Mata", "Bintana", "Kandila"], answer: "Mata" },
  { question: "Magtiayon nga kanunay magkauban bisan unsang panahon.", choices: ["Sapatos", "Kutsara", "Baso"], answer: "Sapatos" },
  { question: "Kung imong ihapak, masamot kadako.", choices: ["Bulang", "Unlan", "Lubi"], answer: "Bulang" },
  { question: "Gahi sa gawas, humok sa sulod.", choices: ["Butong", "Tinapay", "Kamatis"], answer: "Butong" },
  { question: "Ako ang nagpadako sa imo pero dili ginikanan.", choices: ["Silingan", "Balay", "Panahon"], answer: "Panahon" },
  { question: "Adlaw-adlaw nimo makita, pero dili nimo mahikapan.", choices: ["Adlaw", "Bulan", "Suga"], answer: "Adlaw" },
  { question: "Walay baba, pero mokaon.", choices: ["Kalayo", "Hangin", "Tubig"], answer: "Kalayo" },
  { question: "Walay tiil, pero molakaw.", choices: ["Tubig", "Hangin", "Balangaw"], answer: "Tubig" },
  { question: "Walay mata, pero makapakita.", choices: ["Suga", "Bulan", "Radyo"], answer: "Suga" },
  { question: "Dili tawo, pero maghimo og tawo.", choices: ["Kamera", "Kompyuter", "Salamin"], answer: "Kamera" },
  { question: "Dili manok, pero magtukâ.", choices: ["Sapatos", "Gansang", "Kandila"], answer: "Sapatos" },
  { question: "Dili isda, pero molutaw sa tubig.", choices: ["Bangka", "Balangaw", "Daun"], answer: "Bangka" },
  { question: "Nagauban sa adlaw, mawala kung gabii.", choices: ["Landong", "Suga", "Bulan"], answer: "Landong" },
  { question: "Dili kahoy, pero magtindog sa yuta.", choices: ["Poste", "Tawo", "Payong"], answer: "Poste" },
  { question: "Walay kamot, pero moabri ug mosira.", choices: ["Pultahan", "Kandila", "Kahon"], answer: "Pultahan" },
  { question: "Dili tawo, pero makasulti.", choices: ["Radyo", "Telepono", "TV"], answer: "Radyo" },
  { question: "Walay buhok, pero pirmi gikumot.", choices: ["Unlan", "Banig", "Habon"], answer: "Unlan" },
  { question: "Dili bulawan, pero gihuptan.", choices: ["Telepono", "Susi", "Pitaka"], answer: "Telepono" },
  { question: "Dili isda, pero naa sa dagat human sa ulan.", choices: ["Balangaw", "Bangka", "Bulan"], answer: "Balangaw" },
  { question: "Kung mag-uban ta, molamdag ang dalan.", choices: ["Suga", "Radyo", "Kandila"], answer: "Suga" },
  { question: "Dili tawo, pero makapakatawa ug makahilak.", choices: ["Sine", "Telepono", "Libro"], answer: "Sine" },
  { question: "Kung init, molakaw; kung tugnaw, mopundo.", choices: ["Hangin", "Tubig", "Asin"], answer: "Hangin" },
  { question: "Dili papel, pero gisulatan.", choices: ["Board", "Tela", "Karton"], answer: "Board" },
  { question: "Dili isda, pero naay buntot ug molupad.", choices: ["Saranggola", "Ipis", "Langgam"], answer: "Saranggola" },
  { question: "Walay pako, pero molupad.", choices: ["Eroplano", "Payong", "Saranggola"], answer: "Eroplano" },
  { question: "Walay tiil, pero mosaka sa atop.", choices: ["Ulan", "Asin", "Asu"], answer: "Ulan" },
  { question: "Dili tawo, pero magtan-aw sa tawo.", choices: ["Salamin", "Telepono", "TV"], answer: "Salamin" },
  { question: "Dili hayop, pero mokaon ug tawo.", choices: ["Utang", "Kurat", "Kasuko"], answer: "Utang" },
  { question: "Dili magdula, pero magdaog ug mapilde.", choices: ["Panahon", "Bulan", "Ulan"], answer: "Panahon" },
  { question: "Dili tawo, pero maghimo ug damgo.", choices: ["Gabi-i", "Unlan", "Hangin"], answer: "Gabi-i" },
  { question: "Dili bulak, pero magpabango.", choices: ["Pabango", "Sabon", "Kandila"], answer: "Pabango" },
  { question: "Dili kahoy, pero magtubo sa tubig.", choices: ["Lumus", "Bokaw", "Balili"], answer: "Lumus" },
  { question: "Dili tawo, pero makahilom sa tanan.", choices: ["Kamatayon", "Gabi-i", "Hangin"], answer: "Kamatayon" },
  { question: "Dili tawo, pero makapausab sa tawo.", choices: ["Panahon", "Kwarta", "Kahimtang"], answer: "Panahon" },
  { question: "Dili manok, pero magtug-an sa buntag.", choices: ["Orasan", "Radyo", "Telepono"], answer: "Orasan" }
];

let availableRiddles = [...riddles];

function getRandomRiddle() {
  if (availableRiddles.length === 0) {
    availableRiddles = [...riddles]; // Reset when all used
  }

  const index = Math.floor(Math.random() * availableRiddles.length);
  const riddles = availableRiddles[index];
  availableRiddles.splice(index, 1); // Remove selected riddle
  return riddles;
}