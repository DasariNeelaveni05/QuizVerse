const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

const dbPath = path.join(__dirname, 'quizverse.sqlite');

const CATEGORIES_DATA = {
  // 1. School (Class 1-8)
  'school-1-8': {
    subject: { name: 'School Science & Math', slug: 'school-sci-math', icon: '🎒', color: '#10B981', life_stage_slug: 'school-1-8' },
    topics: ['Fractions & Decimals', 'Plants & Photosynthesis', 'Basic Earth Science', 'Forces & Friction'],
    questions: [
      {
        text: 'What is the process by which green plants make their food using sunlight?',
        type: 'mcq', difficulty: 'easy', explanation: 'Photosynthesis is the process used by plants to convert light energy into chemical energy.',
        options: [{ text: 'Photosynthesis', correct: true }, { text: 'Respiration', correct: false }, { text: 'Transpiration', correct: false }, { text: 'Digestion', correct: false }]
      },
      {
        text: 'Which fraction is equivalent to 1/2?',
        type: 'mcq', difficulty: 'easy', explanation: '2/4 simplified by dividing numerator and denominator by 2 equals 1/2.',
        options: [{ text: '2/4', correct: true }, { text: '2/3', correct: false }, { text: '3/4', correct: false }, { text: '1/3', correct: false }]
      },
      {
        text: 'What force pulls objects toward the center of the Earth?',
        type: 'mcq', difficulty: 'easy', explanation: 'Gravity is the invisible force that pulls objects toward each other.',
        options: [{ text: 'Gravity', correct: true }, { text: 'Friction', correct: false }, { text: 'Magnetism', correct: false }, { text: 'Electricity', correct: false }]
      },
      {
        text: 'Water boils at what temperature in Celsius?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Standard boiling point of pure water is 100 degrees Celsius.',
        options: [{ text: '100', correct: true }]
      },
      {
        text: 'Which planet is closest to the Sun?',
        type: 'mcq', difficulty: 'easy', explanation: 'Mercury is the closest planet to the Sun in our Solar System.',
        options: [{ text: 'Mercury', correct: true }, { text: 'Venus', correct: false }, { text: 'Earth', correct: false }, { text: 'Mars', correct: false }]
      },
      {
        text: 'An animal that eats only plants is called a herbivore.',
        type: 'true_false', difficulty: 'easy', explanation: 'Herbivores are animals whose primary food source is plant-based.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the sum of 15 and 27?',
        type: 'fill_blank', difficulty: 'easy', explanation: '15 + 27 = 42.',
        options: [{ text: '42', correct: true }]
      },
      {
        text: 'Which of the following is a primary color?',
        type: 'mcq', difficulty: 'easy', explanation: 'Red, Yellow, and Blue are traditional primary colors.',
        options: [{ text: 'Red', correct: true }, { text: 'Green', correct: false }, { text: 'Orange', correct: false }, { text: 'Purple', correct: false }]
      },
      {
        text: 'Sound travels faster in solids than in air.',
        type: 'true_false', difficulty: 'medium', explanation: 'Sound travels faster in solids because the particles are packed closer together.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'How many days are in a leap year?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'A leap year has 366 days, adding one day in February.',
        options: [{ text: '366', correct: true }]
      },
      {
        text: 'What state of matter has a definite volume but no definite shape?',
        type: 'mcq', difficulty: 'easy', explanation: 'Liquids flow and take the shape of their container but maintain a constant volume.',
        options: [{ text: 'Liquid', correct: true }, { text: 'Solid', correct: false }, { text: 'Gas', correct: false }, { text: 'Plasma', correct: false }]
      },
      {
        text: 'Mammals are cold-blooded animals.',
        type: 'true_false', difficulty: 'easy', explanation: 'Mammals are warm-blooded (endothermic) organisms.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What is the largest organ of the human body?',
        type: 'mcq', difficulty: 'easy', explanation: 'The skin is the largest organ of the human body in terms of surface area and weight.',
        options: [{ text: 'Skin', correct: true }, { text: 'Liver', correct: false }, { text: 'Heart', correct: false }, { text: 'Brain', correct: false }]
      },
      {
        text: 'How many vertices does a cube have?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'A cube has 8 corners or vertices.',
        options: [{ text: '8', correct: true }]
      },
      {
        text: 'Light travels in straight lines.',
        type: 'true_false', difficulty: 'easy', explanation: 'Light travels in straight lines called rectilinear propagation.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which gas do humans breathe out most during respiration?',
        type: 'mcq', difficulty: 'easy', explanation: 'Humans exhale carbon dioxide as a waste product of cellular metabolism.',
        options: [{ text: 'Carbon Dioxide', correct: true }, { text: 'Oxygen', correct: false }, { text: 'Nitrogen', correct: false }, { text: 'Hydrogen', correct: false }]
      },
      {
        text: 'The smallest prime number is:',
        type: 'mcq', difficulty: 'easy', explanation: '2 is the smallest and only even prime number.',
        options: [{ text: '2', correct: true }, { text: '1', correct: false }, { text: '3', correct: false }, { text: '0', correct: false }]
      },
      {
        text: 'What instrument is used to measure body temperature?',
        type: 'mcq', difficulty: 'easy', explanation: 'A thermometer is used to measure temperature.',
        options: [{ text: 'Thermometer', correct: true }, { text: 'Barometer', correct: false }, { text: 'Ammeter', correct: false }, { text: 'Voltmeter', correct: false }]
      },
      {
        text: 'Earth completes one full rotation on its axis in 24 hours.',
        type: 'true_false', difficulty: 'easy', explanation: 'One day/night cycle takes exactly 24 hours due to Earths rotation.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the value of 9 multiplied by 8?',
        type: 'fill_blank', difficulty: 'easy', explanation: '9 * 8 = 72.',
        options: [{ text: '72', correct: true }]
      }
    ]
  },

  // 2. High School (Class 9-10)
  'high-school-9-10': {
    subject: { name: 'High School General Science', slug: 'high-school-science', icon: '🔬', color: '#3B82F6', life_stage_slug: 'high-school-9-10' },
    topics: ['Chemical Reactions', 'Gravitation & Motion', 'Cells & Genetics', 'Periodic Classification'],
    questions: [
      {
        text: 'What is the chemical formula of common table salt?',
        type: 'mcq', difficulty: 'easy', explanation: 'Sodium chloride is represented by NaCl.',
        options: [{ text: 'NaCl', correct: true }, { text: 'HCl', correct: false }, { text: 'NaOH', correct: false }, { text: 'KCl', correct: false }]
      },
      {
        text: 'The value of acceleration due to gravity (g) on the surface of the Earth is approximately:',
        type: 'mcq', difficulty: 'medium', explanation: 'g is approximately 9.8 m/s² on Earth.',
        options: [{ text: '9.8 m/s²', correct: true }, { text: '10 m/s²', correct: false }, { text: '8.8 m/s²', correct: false }, { text: '9.8 cm/s²', correct: false }]
      },
      {
        text: 'Which cell organelle is known as the powerhouse of the cell?',
        type: 'mcq', difficulty: 'easy', explanation: 'Mitochondria generate energy (ATP) for the cell through respiration.',
        options: [{ text: 'Mitochondria', correct: true }, { text: 'Lysosome', correct: false }, { text: 'Ribosome', correct: false }, { text: 'Golgi body', correct: false }]
      },
      {
        text: 'The atomic number of Carbon is:',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Carbon has 6 protons, so its atomic number is 6.',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'Sound waves are longitudinal waves.',
        type: 'true_false', difficulty: 'medium', explanation: 'Sound waves propagate through mechanical compressions and rarefactions parallel to wave direction.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which metal is liquid at room temperature?',
        type: 'mcq', difficulty: 'easy', explanation: 'Mercury (Hg) is a metal with a melting point of -38.83 °C.',
        options: [{ text: 'Mercury', correct: true }, { text: 'Gallium', correct: false }, { text: 'Sodium', correct: false }, { text: 'Lead', correct: false }]
      },
      {
        text: 'What is the pH value of pure water?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Pure water is neutral, with a pH of 7.',
        options: [{ text: '7', correct: true }]
      },
      {
        text: 'Who is known as the father of modern genetics?',
        type: 'mcq', difficulty: 'medium', explanation: 'Gregor Mendel formulated the laws of inheritance through experiments on pea plants.',
        options: [{ text: 'Gregor Mendel', correct: true }, { text: 'Charles Darwin', correct: false }, { text: 'Louis Pasteur', correct: false }, { text: 'Watson and Crick', correct: false }]
      },
      {
        text: 'Rusting of iron is a physical change.',
        type: 'true_false', difficulty: 'easy', explanation: 'Rusting is a chemical reaction of iron with oxygen and moisture forming iron oxide.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What is the standard SI unit of power?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'The SI unit of power is the Watt (W).',
        options: [{ text: 'Watt', correct: true }]
      },
      {
        text: 'Which acid is present in the human stomach to aid digestion?',
        type: 'mcq', difficulty: 'medium', explanation: 'Hydrochloric acid (HCl) is secreted in the stomach to create an acidic environment.',
        options: [{ text: 'Hydrochloric acid', correct: true }, { text: 'Sulphuric acid', correct: false }, { text: 'Nitric acid', correct: false }, { text: 'Acetic acid', correct: false }]
      },
      {
        text: 'In the periodic table, elements in the same vertical column are called groups.',
        type: 'true_false', difficulty: 'easy', explanation: 'Groups are vertical columns; periods are horizontal rows.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What pigment gives plants their green color?',
        type: 'mcq', difficulty: 'easy', explanation: 'Chlorophyll absorbs light and drives photosynthesis, giving leaves their green hue.',
        options: [{ text: 'Chlorophyll', correct: true }, { text: 'Carotenoid', correct: false }, { text: 'Melanin', correct: false }, { text: 'Hemoglobin', correct: false }]
      },
      {
        text: 'How many chambers does a human heart have?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'The human heart consists of 4 chambers: two atria and two ventricles.',
        options: [{ text: '4', correct: true }]
      },
      {
        text: 'Light travels faster in water than in a vacuum.',
        type: 'true_false', difficulty: 'medium', explanation: 'Light reaches its maximum speed in a vacuum (c) and slows down in mediums like water.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which device is used to measure electrical current in a circuit?',
        type: 'mcq', difficulty: 'medium', explanation: 'An ammeter measures current, connected in series.',
        options: [{ text: 'Ammeter', correct: true }, { text: 'Voltmeter', correct: false }, { text: 'Galvanometer', correct: false }, { text: 'Resistor', correct: false }]
      },
      {
        text: 'Which element has the lowest atomic weight?',
        type: 'mcq', difficulty: 'easy', explanation: 'Hydrogen has an atomic mass of approximately 1.008 u.',
        options: [{ text: 'Hydrogen', correct: true }, { text: 'Helium', correct: false }, { text: 'Lithium', correct: false }, { text: 'Oxygen', correct: false }]
      },
      {
        text: 'What gas is produced when an acid reacts with a carbonate?',
        type: 'mcq', difficulty: 'medium', explanation: 'Carbon dioxide gas is released during acid-carbonate neutralizations.',
        options: [{ text: 'Carbon Dioxide', correct: true }, { text: 'Hydrogen', correct: false }, { text: 'Oxygen', correct: false }, { text: 'Chlorine', correct: false }]
      },
      {
        text: 'DNA is found in the nucleus of a eukaryotic cell.',
        type: 'true_false', difficulty: 'easy', explanation: 'The cell nucleus contains the genetic material DNA.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'How many chromosomes does a normal human somatic cell contain?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Human somatic cells have 46 chromosomes (23 pairs).',
        options: [{ text: '46', correct: true }]
      }
    ]
  },

  // 3. Intermediate (Class 11-12)
  'intermediate-11-12': {
    subject: { name: 'Intermediate Chemistry & Physics', slug: 'inter-chem-phys', icon: '🧪', color: '#8B5CF6', life_stage_slug: 'intermediate-11-12' },
    topics: ['Stoichiometry', 'Rotational Mechanics', 'Organic Reactions', 'Wave Optics'],
    questions: [
      {
        text: 'Which thermodynamic state function represents heat content at constant pressure?',
        type: 'mcq', difficulty: 'medium', explanation: 'Enthalpy (H) is defined as H = U + PV, and changes correspond to constant-pressure heat transfer.',
        options: [{ text: 'Enthalpy', correct: true }, { text: 'Entropy', correct: false }, { text: 'Gibbs Free Energy', correct: false }, { text: 'Internal Energy', correct: false }]
      },
      {
        text: 'What is the hybridization of carbon in ethylene (C2H4)?',
        type: 'mcq', difficulty: 'medium', explanation: 'In ethylene, each carbon forms three sigma bonds, resulting in sp2 hybridization.',
        options: [{ text: 'sp2', correct: true }, { text: 'sp3', correct: false }, { text: 'sp', correct: false }, { text: 'dsp2', correct: false }]
      },
      {
        text: 'What is the value of Avogadros constant?',
        type: 'mcq', difficulty: 'easy', explanation: 'Avogadros number is 6.022 * 10^23 molecules/mol.',
        options: [{ text: '6.022 x 10^23', correct: true }, { text: '6.022 x 10^22', correct: false }, { text: '6.022 x 10^24', correct: false }, { text: '6.022 x 10^21', correct: false }]
      },
      {
        text: 'Entropy of a perfect crystal at absolute zero temperature is:',
        type: 'fill_blank', difficulty: 'medium', explanation: 'By Third Law of Thermodynamics, entropy of a pure crystalline substance at 0 K is 0.',
        options: [{ text: '0', correct: true }]
      },
      {
        text: 'Moment of inertia of a solid sphere of mass M and radius R about its diameter is 2/5 * MR².',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Moment of inertia of a solid sphere is 2/5 MR²; for a hollow sphere, it is 2/3 MR².',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which electromagnetic radiation has the highest frequency?',
        type: 'mcq', difficulty: 'easy', explanation: 'Gamma rays have the shortest wavelength and highest frequency/energy.',
        options: [{ text: 'Gamma rays', correct: true }, { text: 'X-rays', correct: false }, { text: 'Ultraviolet', correct: false }, { text: 'Infrared', correct: false }]
      },
      {
        text: 'What is the oxidation state of Oxygen in peroxides?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'In peroxides like H2O2, the oxidation state of Oxygen is -1.',
        options: [{ text: '-1', correct: true }]
      },
      {
        text: 'Which law states that at constant temperature, volume is inversely proportional to pressure?',
        type: 'mcq', difficulty: 'easy', explanation: 'Boyles Law defines the P-V inverse relationship at constant T.',
        options: [{ text: 'Boyles Law', correct: true }, { text: 'Charles Law', correct: false }, { text: 'Gay-Lussacs Law', correct: false }, { text: 'Avogadros Law', correct: false }]
      },
      {
        text: 'Is the orbital angular momentum of an s-electron equal to zero?',
        type: 'true_false', difficulty: 'hard', explanation: 'Yes. For s-orbitals, the azimuthal quantum number l = 0, so orbital angular momentum L = sqrt(l(l+1)) h-bar = 0.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the principal quantum number of the valence shell of Sodium?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Sodium (Z=11) has config 1s2 2s2 2p6 3s1. The principal quantum number of valence shell is 3.',
        options: [{ text: '3', correct: true }]
      },
      {
        text: 'Which effect explains the emission of electrons when light shines on a metal?',
        type: 'mcq', difficulty: 'medium', explanation: 'The Photoelectric Effect explains electron ejection by photons above threshold frequency.',
        options: [{ text: 'Photoelectric Effect', correct: true }, { text: 'Compton Effect', correct: false }, { text: 'Zeeman Effect', correct: false }, { text: 'Stark Effect', correct: false }]
      },
      {
        text: 'A catalyst increases the equilibrium constant of a chemical reaction.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. A catalyst only increases rates of forward and reverse reactions equally, but does not alter equilibrium state/constant.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What is the main component of natural gas?',
        type: 'mcq', difficulty: 'easy', explanation: 'Methane (CH4) makes up 70-90% of natural gas.',
        options: [{ text: 'Methane', correct: true }, { text: 'Ethane', correct: false }, { text: 'Propane', correct: false }, { text: 'Butane', correct: false }]
      },
      {
        text: 'What is the formula mass of Carbon dioxide in g/mol?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Carbon (12) + Oxygen (16 * 2) = 44 g/mol.',
        options: [{ text: '44', correct: true }]
      },
      {
        text: 'A concave mirror can form a real image.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Concave mirrors form real, inverted images for objects placed beyond their focus.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which organic functional group is represented by -CHO?',
        type: 'mcq', difficulty: 'easy', explanation: 'The formyl group -CHO represents aldehydes.',
        options: [{ text: 'Aldehyde', correct: true }, { text: 'Ketone', correct: false }, { text: 'Carboxylic Acid', correct: false }, { text: 'Ester', correct: false }]
      },
      {
        text: 'The focal length of a plane mirror is:',
        type: 'mcq', difficulty: 'medium', explanation: 'A plane mirror acts as a sphere of infinite radius, so its focal length is infinite.',
        options: [{ text: 'Infinity', correct: true }, { text: 'Zero', correct: false }, { text: '10 cm', correct: false }, { text: '-10 cm', correct: false }]
      },
      {
        text: 'What is the SI unit of electric potential?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'The SI unit of potential difference or electromotive force is the Volt (V).',
        options: [{ text: 'Volt', correct: true }]
      },
      {
        text: 'An ideal gas undergoes compression with zero heat exchange in an adiabatic process.',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Adiabatic process is defined by Q = 0.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the charge of an electron in Coulombs (magnitude only, times 10^-19)?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'The basic unit of charge is 1.6 x 10^-19 Coulombs.',
        options: [{ text: '1.6', correct: true }]
      }
    ]
  },

  // 4. Entrance Exams (JEE)
  'entrance-exams': {
    subject: { name: 'JEE Advanced Prep', slug: 'jee-prep', icon: '📐', color: '#F59E0B', life_stage_slug: 'entrance-exams' },
    topics: ['Calculus & Limits', 'Electromagnetism', 'Co-ordinate Geometry', 'Modern Physics'],
    questions: [
      {
        text: 'Evaluate: lim (x->0) (sin x / x).',
        type: 'mcq', difficulty: 'easy', explanation: 'By standard limit rule or LHospitals rule, the limit equals 1.',
        options: [{ text: '1', correct: true }, { text: '0', correct: false }, { text: 'Infinity', correct: false }, { text: 'Not Defined', correct: false }]
      },
      {
        text: 'If a charge q is placed at the center of a cube, what is the electric flux through any one face?',
        type: 'mcq', difficulty: 'medium', explanation: 'By Gauss Law, total flux is q/e0. Since a cube has 6 symmetrical faces, flux through one face is q / 6e0.',
        options: [{ text: 'q / (6ε₀)', correct: true }, { text: 'q / ε₀', correct: false }, { text: 'q / (2ε₀)', correct: false }, { text: 'q / (8ε₀)', correct: false }]
      },
      {
        text: 'The eccentricity of a rectangular hyperbola is:',
        type: 'mcq', difficulty: 'medium', explanation: 'For a rectangular hyperbola, a = b. Since e = sqrt(1 + b²/a²), e = sqrt(2).',
        options: [{ text: '√2', correct: true }, { text: '2', correct: false }, { text: '1', correct: false }, { text: '1/√2', correct: false }]
      },
      {
        text: 'Find the derivative of x^x with respect to x at x = 1.',
        type: 'fill_blank', difficulty: 'hard', explanation: 'd/dx(x^x) = x^x(1 + ln x). At x=1, this is 1^1(1 + ln 1) = 1.',
        options: [{ text: '1', correct: true }]
      },
      {
        text: 'De Broglies wavelength of a particle is inversely proportional to its momentum.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. lambda = h / p, where p is momentum.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the order of the differential equation: (dy/dx)² + y = sin x?',
        type: 'mcq', difficulty: 'medium', explanation: 'The order is determined by the highest derivative present, which is dy/dx (order 1).',
        options: [{ text: '1', correct: true }, { text: '2', correct: false }, { text: '0', correct: false }, { text: '3', correct: false }]
      },
      {
        text: 'Calculate the maximum number of tangents that can be drawn from an external point to a circle.',
        type: 'fill_blank', difficulty: 'easy', explanation: 'From any point outside a circle, exactly 2 tangents can be drawn.',
        options: [{ text: '2', correct: true }]
      },
      {
        text: 'Which of the following functions is continuous everywhere but not differentiable at x = 0?',
        type: 'mcq', difficulty: 'medium', explanation: 'f(x) = |x| has a sharp corner at x = 0, making it non-differentiable there.',
        options: [{ text: '|x|', correct: true }, { text: 'x²', correct: false }, { text: 'sin x', correct: false }, { text: 'e^x', correct: false }]
      },
      {
        text: 'The cross product of two parallel vectors is zero.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. |A x B| = |A||B| sin(theta). Since theta = 0, sin(0) = 0.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'The value of cos(pi) is:',
        type: 'fill_blank', difficulty: 'easy', explanation: 'cos(180 degrees) = -1.',
        options: [{ text: '-1', correct: true }]
      },
      {
        text: 'What is the equivalent resistance of two resistors of 4 ohms and 12 ohms connected in parallel?',
        type: 'mcq', difficulty: 'medium', explanation: '1/Rp = 1/4 + 1/12 = 4/12 = 1/3 => Rp = 3 ohms.',
        options: [{ text: '3 ohms', correct: true }, { text: '16 ohms', correct: false }, { text: '8 ohms', correct: false }, { text: '48 ohms', correct: false }]
      },
      {
        text: 'Lenzs law is a consequence of the law of conservation of momentum.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. Lenzs law enforces conservation of energy.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which logic gate is known as a universal gate?',
        type: 'mcq', difficulty: 'easy', explanation: 'NAND and NOR gates are universal gates because any logic gate can be built from them.',
        options: [{ text: 'NAND', correct: true }, { text: 'AND', correct: false }, { text: 'OR', correct: false }, { text: 'XOR', correct: false }]
      },
      {
        text: 'If A is a square matrix of order 3 such that det(A) = 4, then det(2A) is:',
        type: 'fill_blank', difficulty: 'hard', explanation: 'det(kA) = k^n det(A). For order 3, det(2A) = 2^3 * 4 = 8 * 4 = 32.',
        options: [{ text: '32', correct: true }]
      },
      {
        text: 'Light waves are electromagnetic in nature and transverse.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Light consists of transverse oscillations of electric and magnetic fields.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'A radioactive element decays to half of its initial amount in one half-life.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. By definition, half-life is the time taken for half of the radioactive atoms to decay.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'The radius of orbit of a Bohr hydrogen atom is proportional to:',
        type: 'mcq', difficulty: 'hard', explanation: 'r = n²h²e0 / (pi * m * z * e²), so r is proportional to n².',
        options: [{ text: 'n²', correct: true }, { text: 'n', correct: false }, { text: '1/n', correct: false }, { text: 'n³', correct: false }]
      },
      {
        text: 'The force between two charges is inversely proportional to the square of distance between them.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Coulombs law states F = k q1q2 / r².',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the sum of the infinite geometric series: 1 + 1/2 + 1/4 + 1/8 + ...?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Sum = a / (1 - r) = 1 / (1 - 1/2) = 2.',
        options: [{ text: '2', correct: true }]
      },
      {
        text: 'At what angle does the projectile range reach its maximum value?',
        type: 'mcq', difficulty: 'easy', explanation: 'R = u² sin(2*theta) / g. For max range, sin(2*theta) = 1 => 2*theta = 90 => theta = 45 degrees.',
        options: [{ text: '45 degrees', correct: true }, { text: '30 degrees', correct: false }, { text: '60 degrees', correct: false }, { text: '90 degrees', correct: false }]
      }
    ]
  },

  // 5. NEET Biology Prep (under Entrance Exams in DB - but we treat as its own subject here)
  'neet-prep': {
    subject: { name: 'NEET Biology Prep', slug: 'neet-prep', icon: '🧬', color: '#EC4899', life_stage_slug: 'entrance-exams' },
    topics: ['Human Physiology', 'Genetics & Evolution', 'Plant Physiology', 'Cell Structure'],
    questions: [
      {
        text: 'Which cellular structure is active in protein synthesis?',
        type: 'mcq', difficulty: 'easy', explanation: 'Ribosomes translate mRNA into protein polypeptide chains.',
        options: [{ text: 'Ribosome', correct: true }, { text: 'Lysosome', correct: false }, { text: 'Centrosome', correct: false }, { text: 'Vacuole', correct: false }]
      },
      {
        text: 'Which hormone regulates glucose levels in human blood?',
        type: 'mcq', difficulty: 'easy', explanation: 'Insulin produced by pancreas beta cells lowers blood glucose.',
        options: [{ text: 'Insulin', correct: true }, { text: 'Thyroxin', correct: false }, { text: 'Adrenaline', correct: false }, { text: 'Estrogen', correct: false }]
      },
      {
        text: 'How many carbon atoms are in a glucose molecule?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Glucose is a hexose sugar with chemical formula C6H12O6.',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'The process of double fertilization is unique to angiosperms (flowering plants).',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Angiosperms involve syngamy and triple fusion forming endosperm.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which plant tissue is responsible for transport of water?',
        type: 'mcq', difficulty: 'easy', explanation: 'Xylem transports water and minerals up; Phloem distributes photosynthetic sugars.',
        options: [{ text: 'Xylem', correct: true }, { text: 'Phloem', correct: false }, { text: 'Parenchyma', correct: false }, { text: 'Collenchyma', correct: false }]
      },
      {
        text: 'What gas is evolved during photosynthesis in green plants?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Oxygen (O2) is produced by the photolysis of water in light reactions.',
        options: [{ text: 'Oxygen', correct: true }]
      },
      {
        text: 'Red blood cells (RBCs) do not contain a nucleus in adult humans.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Enucleated adult RBCs provide maximum room for hemoglobin transport.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Where does the Krebs Cycle occur in eukaryotic cells?',
        type: 'mcq', difficulty: 'medium', explanation: 'Krebs Cycle reactions take place inside the mitochondrial matrix.',
        options: [{ text: 'Mitochondrial Matrix', correct: true }, { text: 'Cytoplasm', correct: false }, { text: 'Chloroplast', correct: false }, { text: 'Ribosome', correct: false }]
      },
      {
        text: 'Which blood group is considered the universal donor?',
        type: 'mcq', difficulty: 'medium', explanation: 'O negative blood lacks A, B, and Rh antigens, making it safe for transfusion to any patient.',
        options: [{ text: 'O negative', correct: true }, { text: 'AB positive', correct: false }, { text: 'A positive', correct: false }, { text: 'B negative', correct: false }]
      },
      {
        text: 'What is the main nitrogenous waste product in human urine?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Urea is excreted as the primary nitrogenous waste by ureotelic mammals.',
        options: [{ text: 'Urea', correct: true }]
      },
      {
        text: 'Alleles are alternative forms of the same gene.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Alleles occupy the same locus on homologous chromosomes.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which component of blood is responsible for clotting?',
        type: 'mcq', difficulty: 'easy', explanation: 'Platelets (thrombocytes) initiate coagulation cascades.',
        options: [{ text: 'Platelets', correct: true }, { text: 'Leukocytes', correct: false }, { text: 'Plasma', correct: false }, { text: 'Erythrocytes', correct: false }]
      },
      {
        text: 'How many base pairs are there in one complete turn of B-DNA double helix?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'B-DNA has 10 base pairs per helical pitch/turn.',
        options: [{ text: '10', correct: true }]
      },
      {
        text: 'The study of fungi is known as Mycology.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Mycology is the study of fungi; Phycology is the study of algae.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which disease is caused by deficiency of Vitamin C?',
        type: 'mcq', difficulty: 'easy', explanation: 'Scurvy is characterized by swollen bleeding gums due to defective collagen synthesis.',
        options: [{ text: 'Scurvy', correct: true }, { text: 'Rickets', correct: false }, { text: 'Beri-beri', correct: false }, { text: 'Pellagra', correct: false }]
      },
      {
        text: 'What is the chemical name of Vitamin A?',
        type: 'mcq', difficulty: 'medium', explanation: 'Retinol is essential for rhodopsin formation in eyes.',
        options: [{ text: 'Retinol', correct: true }, { text: 'Calciferol', correct: false }, { text: 'Ascorbic Acid', correct: false }, { text: 'Tocopherol', correct: false }]
      },
      {
        text: 'Cell division by meiosis results in four haploid daughter cells.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Meiosis decreases chromosome count to half in gametes.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'How many cranial nerves do humans have?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Humans have 12 pairs of cranial nerves.',
        options: [{ text: '12', correct: true }]
      },
      {
        text: 'Which organ filters urea out of blood in the human body?',
        type: 'mcq', difficulty: 'easy', explanation: 'The kidneys filter blood through nephrons to produce urine.',
        options: [{ text: 'Kidney', correct: true }, { text: 'Liver', correct: false }, { text: 'Spleen', correct: false }, { text: 'Lungs', correct: false }]
      },
      {
        text: 'What chemical bonds hold complementary bases together in DNA?',
        type: 'mcq', difficulty: 'medium', explanation: 'Hydrogen bonds (2 between A-T, 3 between G-C) stabilize the DNA ladder.',
        options: [{ text: 'Hydrogen Bonds', correct: true }, { text: 'Covalent Bonds', correct: false }, { text: 'Ionic Bonds', correct: false }, { text: 'Peptide Bonds', correct: false }]
      }
    ]
  },

  // 6. UPSC (Competitive Exams)
  'upsc-prep': {
    subject: { name: 'UPSC Indian Polity & History', slug: 'upsc-prep', icon: '🏛️', color: '#10B981', life_stage_slug: 'competitive-exams' },
    topics: ['Indian Polity', 'Modern Indian History', 'Economic Development', 'Geography'],
    questions: [
      {
        text: 'Which Article of the Indian Constitution guarantees the Right to Equality?',
        type: 'mcq', difficulty: 'medium', explanation: 'Articles 14 to 18 of the constitution cover the Right to Equality.',
        options: [{ text: 'Article 14', correct: true }, { text: 'Article 19', correct: false }, { text: 'Article 21', correct: false }, { text: 'Article 32', correct: false }]
      },
      {
        text: 'The battle of Plassey was fought in which year?',
        type: 'mcq', difficulty: 'medium', explanation: 'The Battle of Plassey was fought on June 23, 1757, between Siraj-ud-Daulah and the British East India Company.',
        options: [{ text: '1757', correct: true }, { text: '1764', correct: false }, { text: '1857', correct: false }, { text: '1789', correct: false }]
      },
      {
        text: 'Who acts as the ex-officio chairman of Rajya Sabha in India?',
        type: 'mcq', difficulty: 'easy', explanation: 'The Vice-President of India acts as the ex-officio chairman of Rajya Sabha.',
        options: [{ text: 'Vice-President', correct: true }, { text: 'Prime Minister', correct: false }, { text: 'President', correct: false }, { text: 'Speaker', correct: false }]
      },
      {
        text: 'What is the tenure of a member of Rajya Sabha in years?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Rajya Sabha members are elected for a term of 6 years, with one-third retiring every 2 years.',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'The Directive Principles of State Policy in the Constitution are justiciable in nature.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. Unlike Fundamental Rights, DPSPs (Part IV) are non-justiciable in court.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Who was the first Governor-General of independent India?',
        type: 'mcq', difficulty: 'medium', explanation: 'Lord Mountbatten served as the first Governor-General of independent India, followed by C. Rajagopalachari.',
        options: [{ text: 'Lord Mountbatten', correct: true }, { text: 'C. Rajagopalachari', correct: false }, { text: 'Dr. Rajendra Prasad', correct: false }, { text: 'Jawaharlal Nehru', correct: false }]
      },
      {
        text: 'Which tax is shared between the Centre and States based on Finance Commission recommendations?',
        type: 'mcq', difficulty: 'hard', explanation: 'Income Tax and GST are shared between the Centre and States.',
        options: [{ text: 'Income Tax', correct: true }, { text: 'Customs Duty', correct: false }, { text: 'Export Duty', correct: false }, { text: 'Corporate Tax', correct: false }]
      },
      {
        text: 'The fundamental duties were added to the Indian Constitution by which Amendment Act?',
        type: 'fill_blank', difficulty: 'hard', explanation: 'The 42nd Constitutional Amendment Act of 1976 added Fundamental Duties.',
        options: [{ text: '42nd', correct: true }]
      },
      {
        text: 'Money Bills can be introduced in either house of Parliament.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Under Article 110, Money Bills can only be introduced in Lok Sabha with Presidents recommendation.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What is the maximum strength of Lok Sabha as per the Constitution?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'The maximum strength is 552 members.',
        options: [{ text: '552', correct: true }]
      },
      {
        text: 'Which national park is famous for the One-horned Rhinoceros?',
        type: 'mcq', difficulty: 'easy', explanation: 'Kaziranga National Park in Assam holds the worlds largest population of great Indian one-horned rhinoceroses.',
        options: [{ text: 'Kaziranga', correct: true }, { text: 'Jim Corbett', correct: false }, { text: 'Gir Forest', correct: false }, { text: 'Sundarbans', correct: false }]
      },
      {
        text: 'The President of India can declare a Financial Emergency under Article 360.',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Article 360 allows the President to declare financial emergency, though it has never been declared in India.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Who founded the Brahmo Samaj in 1828?',
        type: 'mcq', difficulty: 'medium', explanation: 'Raja Ram Mohan Roy founded the Brahmo Samaj to reform Hindu society.',
        options: [{ text: 'Raja Ram Mohan Roy', correct: true }, { text: 'Swami Vivekananda', correct: false }, { text: 'Ishwar Chandra Vidyasagar', correct: false }, { text: 'Dayananda Saraswati', correct: false }]
      },
      {
        text: 'How many schedules are there in the Constitution of India currently?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Currently, the Indian Constitution has 12 schedules (initially there were 8).',
        options: [{ text: '12', correct: true }]
      },
      {
        text: 'The Governor of an Indian State is appointed by the President.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Under Article 155, the Governor is appointed directly by the President.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which constitutional body conducts elections to Parliament and State Legislatures in India?',
        type: 'mcq', difficulty: 'easy', explanation: 'The Election Commission of India (ECI) under Article 324 manages these elections.',
        options: [{ text: 'Election Commission', correct: true }, { text: 'UPSC', correct: false }, { text: 'Finance Commission', correct: false }, { text: 'Law Commission', correct: false }]
      },
      {
        text: 'The first census of India was held during the tenure of Lord Mayo in which year?',
        type: 'mcq', difficulty: 'hard', explanation: 'The first non-synchronous census was held in 1872.',
        options: [{ text: '1872', correct: true }, { text: '1881', correct: false }, { text: '1891', correct: false }, { text: '1901', correct: false }]
      },
      {
        text: 'What is the term of the Comptroller and Auditor General (CAG) of India in years?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'CAG is appointed for a term of 6 years or up to 65 years of age, whichever is earlier.',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'The Chief Justice of India is administered the oath of office by the President.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. The President of India administers the oath of office to the CJI.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which port is known as the "Gateway of India"?',
        type: 'mcq', difficulty: 'easy', explanation: 'Mumbai Port is historically referred to as the Gateway of India.',
        options: [{ text: 'Mumbai', correct: true }, { text: 'Chennai', correct: false }, { text: 'Kolkata', correct: false }, { text: 'Kochi', correct: false }]
      }
    ]
  },

  // 7. SSC Exams
  'ssc-prep': {
    subject: { name: 'SSC Quantitative Aptitude & GS', slug: 'ssc-prep', icon: '🏆', color: '#06B6D4', life_stage_slug: 'competitive-exams' },
    topics: ['Algebra & Geometry', 'General Awareness', 'SSC Arithmetic', 'Trigonometry'],
    questions: [
      {
        text: 'If A:B = 2:3 and B:C = 4:5, then what is A:B:C?',
        type: 'mcq', difficulty: 'easy', explanation: 'Make B equal: A:B = 8:12, B:C = 12:15. So A:B:C = 8:12:15.',
        options: [{ text: '8:12:15', correct: true }, { text: '2:4:5', correct: false }, { text: '6:9:15', correct: false }, { text: '8:9:15', correct: false }]
      },
      {
        text: 'The diagonal of a square is 10 cm. Find its area in sq. cm.',
        type: 'mcq', difficulty: 'medium', explanation: 'Area of square = (d²)/2 = (100)/2 = 50 sq. cm.',
        options: [{ text: '50', correct: true }, { text: '100', correct: false }, { text: '25', correct: false }, { text: '75', correct: false }]
      },
      {
        text: 'What is the sum of all interior angles of a regular hexagon?',
        type: 'mcq', difficulty: 'medium', explanation: 'Sum of angles = (n - 2) * 180 = (6 - 2) * 180 = 720 degrees.',
        options: [{ text: '720 degrees', correct: true }, { text: '540 degrees', correct: false }, { text: '900 degrees', correct: false }, { text: '360 degrees', correct: false }]
      },
      {
        text: 'If 15% of a number is 45, what is the number?',
        type: 'fill_blank', difficulty: 'easy', explanation: '0.15 * x = 45 => x = 45 / 0.15 = 300.',
        options: [{ text: '300', correct: true }]
      },
      {
        text: 'A sum of money doubles itself in 10 years at simple interest. The rate of interest is 10%.',
        type: 'true_false', difficulty: 'medium', explanation: 'SI = P. SI = P * R * T / 100 => P = P * R * 10 / 100 => R = 10%.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Find the HCF of 24, 36, and 40.',
        type: 'mcq', difficulty: 'easy', explanation: 'Factors: 24 = 2³*3, 36 = 2²*3², 40 = 2³*5. Highest common factor is 2² = 4.',
        options: [{ text: '4', correct: true }, { text: '8', correct: false }, { text: '12', correct: false }, { text: '2', correct: false }]
      },
      {
        text: 'Calculate the average of first 50 natural numbers.',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Average of first n natural numbers is (n+1)/2. For n=50, average is 51/2 = 25.5.',
        options: [{ text: '25.5', correct: true }]
      },
      {
        text: 'In an election, a candidate got 60% votes and won by 200 votes. Find the total votes cast.',
        type: 'mcq', difficulty: 'medium', explanation: 'Winner got 60%, loser got 40%. Diff = 20% of votes = 200 => Total votes = 1000.',
        options: [{ text: '1000', correct: true }, { text: '1200', correct: false }, { text: '800', correct: false }, { text: '1500', correct: false }]
      },
      {
        text: 'The value of tan(45°) is 1.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. tan(45) = sin(45)/cos(45) = 1.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Find the value of (12 * 8) - (15 * 5).',
        type: 'fill_blank', difficulty: 'easy', explanation: '96 - 75 = 21.',
        options: [{ text: '21', correct: true }]
      },
      {
        text: 'Who was the first woman ruler of Delhi Sultanate?',
        type: 'mcq', difficulty: 'easy', explanation: 'Razia Sultana, daughter of Iltutmish, ruled from 1236 to 1240.',
        options: [{ text: 'Razia Sultana', correct: true }, { text: 'Chand Bibi', correct: false }, { text: 'Noor Jahan', correct: false }, { text: 'Rani Laxmibai', correct: false }]
      },
      {
        text: 'Deficiency of Vitamin D causes Rickets in children.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Vitamin D is essential for calcium absorption in bones.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which planet is known as the "Red Planet"?',
        type: 'mcq', difficulty: 'easy', explanation: 'Mars contains iron oxides on its surface, giving it a red appearance.',
        options: [{ text: 'Mars', correct: true }, { text: 'Venus', correct: false }, { text: 'Jupiter', correct: false }, { text: 'Saturn', correct: false }]
      },
      {
        text: 'How many fundamental rights are currently granted to Indian citizens?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'There are 6 fundamental rights currently (previously 7, Right to Property was deleted).',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'The chemical formula of ozone is O3.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Ozone is an allotrope of oxygen with 3 oxygen atoms.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which enzyme is present in human saliva?',
        type: 'mcq', difficulty: 'medium', explanation: 'Salivary amylase (ptyalin) digests starch into sugars.',
        options: [{ text: 'Amylase', correct: true }, { text: 'Pepsin', correct: false }, { text: 'Trypsin', correct: false }, { text: 'Lipase', correct: false }]
      },
      {
        text: 'Who wrote the national song "Vande Mataram"?',
        type: 'mcq', difficulty: 'easy', explanation: 'Bankim Chandra Chattopadhyay wrote it in his novel Anandamath.',
        options: [{ text: 'Bankim Chandra Chattopadhyay', correct: true }, { text: 'Rabindranath Tagore', correct: false }, { text: 'Sarojini Naidu', correct: false }, { text: 'Sri Aurobindo', correct: false }]
      },
      {
        text: 'What is the sum of the angles of a triangle in degrees?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'The sum of internal angles of any triangle is 180 degrees.',
        options: [{ text: '180', correct: true }]
      },
      {
        text: 'The S.I. unit of pressure is Pascal.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Pascal (Pa) is defined as one newton per square meter.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Who was the founder of the Maurya Empire?',
        type: 'mcq', difficulty: 'easy', explanation: 'Chandragupta Maurya founded the Maurya dynasty with the help of Chanakya.',
        options: [{ text: 'Chandragupta Maurya', correct: true }, { text: 'Ashoka', correct: false }, { text: 'Bindusara', correct: false }, { text: 'Samudragupta', correct: false }]
      }
    ]
  },

  // 8. Banking Exams
  'banking-prep': {
    subject: { name: 'Banking Reasoning & Quantitative', slug: 'banking-prep', icon: '💸', color: '#EC4899', life_stage_slug: 'competitive-exams' },
    topics: ['Data Interpretation', 'Syllogisms & Logic', 'Banking Arithmetic', 'Verbal Aptitude'],
    questions: [
      {
        text: 'Statements: All pens are books. Some books are rulers. Conclusions: I. Some pens are rulers. II. Some rulers are books.',
        type: 'mcq', difficulty: 'medium', explanation: 'Only conclusion II follows logically because books and rulers overlap, but there is no direct link between pens and rulers.',
        options: [{ text: 'Only II follows', correct: true }, { text: 'Only I follows', correct: false }, { text: 'Both I and II follow', correct: false }, { text: 'Neither follows', correct: false }]
      },
      {
        text: 'A boat goes 12 km/hr in still water. If the speed of the stream is 3 km/hr, find the downstream speed.',
        type: 'mcq', difficulty: 'easy', explanation: 'Downstream speed = speed of boat + speed of stream = 12 + 3 = 15 km/hr.',
        options: [{ text: '15 km/hr', correct: true }, { text: '9 km/hr', correct: false }, { text: '18 km/hr', correct: false }, { text: '12 km/hr', correct: false }]
      },
      {
        text: 'What is the simple interest on Rs. 5000 at 8% per annum for 3 years?',
        type: 'mcq', difficulty: 'easy', explanation: 'SI = P * R * T / 100 = 5000 * 8 * 3 / 100 = 1200.',
        options: [{ text: 'Rs. 1200', correct: true }, { text: 'Rs. 1000', correct: false }, { text: 'Rs. 1500', correct: false }, { text: 'Rs. 800', correct: false }]
      },
      {
        text: 'If A, B, and C can complete a work in 10, 12, and 15 days respectively, working together they take how many days?',
        type: 'fill_blank', difficulty: 'medium', explanation: '1/Total = 1/10 + 1/12 + 1/15 = (6 + 5 + 4)/60 = 15/60 = 1/4 => 4 days.',
        options: [{ text: '4', correct: true }]
      },
      {
        text: 'Compound interest is always greater than simple interest on the same principal and rate for a period of 1 year.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. For 1 year, if interest is compounded annually, CI equals SI.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Find the next number in series: 2, 6, 12, 20, 30, ?',
        type: 'mcq', difficulty: 'easy', explanation: 'Differences are +4, +6, +8, +10. Next difference is +12. 30 + 12 = 42.',
        options: [{ text: '42', correct: true }, { text: '40', correct: false }, { text: '36', correct: false }, { text: '45', correct: false }]
      },
      {
        text: 'Evaluate: 40% of 250 + 25% of 160.',
        type: 'fill_blank', difficulty: 'easy', explanation: '0.40 * 250 = 100. 0.25 * 160 = 40. 100 + 40 = 140.',
        options: [{ text: '140', correct: true }]
      },
      {
        text: 'Pointing to a photograph, a man said, "I have no brother or sister but that mans father is my fathers son." Whose photograph was it?',
        type: 'mcq', difficulty: 'hard', explanation: 'Since he has no sibling, his fathers son is himself. So, the mans father is himself, meaning it is his sons photo.',
        options: [{ text: 'His son', correct: true }, { text: 'His father', correct: false }, { text: 'Himself', correct: false }, { text: 'His nephew', correct: false }]
      },
      {
        text: 'In bank loans, NPA stands for Non-Performing Asset.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Loans where payment is overdue for more than 90 days are NPAs.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the current policy repo rate as decided by RBI (express as percentage, e.g. 6.5)?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'The standard policy rate has been stable at 6.5%.',
        options: [{ text: '6.5', correct: true }]
      },
      {
        text: 'A sum of money compounded annually becomes Rs. 2420 in 2 years and Rs. 2662 in 3 years. Find the rate of interest.',
        type: 'mcq', difficulty: 'hard', explanation: 'Interest in 3rd year = 2662 - 2420 = 242. Rate = (242 / 2420) * 100 = 10%.',
        options: [{ text: '10%', correct: true }, { text: '5%', correct: false }, { text: '12%', correct: false }, { text: '8%', correct: false }]
      },
      {
        text: 'The Reserve Bank of India (RBI) was nationalized in the year 1949.',
        type: 'true_false', difficulty: 'medium', explanation: 'True. RBI was established in 1935 and nationalized in 1949.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which bank is the largest public sector bank in India?',
        type: 'mcq', difficulty: 'easy', explanation: 'State Bank of India (SBI) is the largest public sector bank in India.',
        options: [{ text: 'State Bank of India', correct: true }, { text: 'Punjab National Bank', correct: false }, { text: 'Bank of Baroda', correct: false }, { text: 'HDFC Bank', correct: false }]
      },
      {
        text: 'How many digits are in an IFSC code?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'IFSC has 11 alphanumeric characters.',
        options: [{ text: '11', correct: true }]
      },
      {
        text: 'MICR code on a check consists of 9 digits.',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Magnetic Ink Character Recognition code has 9 digits representing city, bank, and branch.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'In banking, RTGS stands for Real Time Gross Settlement.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. RTGS is continuous real-time fund settlement.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which card allows you to borrow money against a line of credit?',
        type: 'mcq', difficulty: 'easy', explanation: 'Credit cards permit borrowing within credit limits, unlike debit cards which draw directly from deposits.',
        options: [{ text: 'Credit Card', correct: true }, { text: 'Debit Card', correct: false }, { text: 'ATM Card', correct: false }, { text: 'Prepaid Card', correct: false }]
      },
      {
        text: 'What is the term duration of a Treasury Bill in India (enter one of: 91, 182, 364)?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Treasury bills are issued in three tenors: 91 days, 182 days, and 364 days.',
        options: [{ text: '91', correct: true }, { text: '182', correct: true }, { text: '364', correct: true }]
      },
      {
        text: 'Inflation reduces the purchasing power of money.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. General price rise implies one unit of currency buys fewer goods.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which regulator supervises Regional Rural Banks (RRBs) in India?',
        type: 'mcq', difficulty: 'hard', explanation: 'NABARD supervises RRBs.',
        options: [{ text: 'NABARD', correct: true }, { text: 'RBI', correct: false }, { text: 'SEBI', correct: false }, { text: 'SIDBI', correct: false }]
      }
    ]
  },

  // 9. Degree / B.Tech
  'degree-btech': {
    subject: { name: 'B.Tech CS Core Subjects', slug: 'btech-cs-core', icon: '🎓', color: '#4F46E5', life_stage_slug: 'degree-btech' },
    topics: ['Operating Systems', 'Database Systems', 'Computer Networks', 'Software Engineering'],
    questions: [
      {
        text: 'Which condition is NOT necessary for a deadlock to occur?',
        type: 'mcq', difficulty: 'medium', explanation: 'Deadlocks require four conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Preemption breaks deadlock.',
        options: [{ text: 'Preemption', correct: true }, { text: 'Mutual Exclusion', correct: false }, { text: 'Circular Wait', correct: false }, { text: 'Hold and Wait', correct: false }]
      },
      {
        text: 'In SQL, which clause is used to filter group results after grouping?',
        type: 'mcq', difficulty: 'easy', explanation: 'HAVING filters aggregated groups, whereas WHERE filters individual rows before grouping.',
        options: [{ text: 'HAVING', correct: true }, { text: 'WHERE', correct: false }, { text: 'GROUP BY', correct: false }, { text: 'ORDER BY', correct: false }]
      },
      {
        text: 'Which layer of the OSI model handles routing and packet forwarding?',
        type: 'mcq', difficulty: 'easy', explanation: 'The Network Layer (Layer 3) handles routing, IP addressing, and packet forwarding.',
        options: [{ text: 'Network Layer', correct: true }, { text: 'Transport Layer', correct: false }, { text: 'Data Link Layer', correct: false }, { text: 'Physical Layer', correct: false }]
      },
      {
        text: 'What is the default port number of HTTP?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'HTTP standard port is 80; HTTPS standard port is 443.',
        options: [{ text: '80', correct: true }]
      },
      {
        text: 'A primary key in a database table can contain NULL values.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Primary keys must be unique and NOT NULL to uniquely identify each row.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which memory allocation scheme suffers from external fragmentation?',
        type: 'mcq', difficulty: 'medium', explanation: 'Segmentation uses variable-sized blocks, leading to external fragmentation over time.',
        options: [{ text: 'Segmentation', correct: true }, { text: 'Paging', correct: false }, { text: 'Virtual Memory', correct: false }, { text: 'Cache Memory', correct: false }]
      },
      {
        text: 'How many layers are in the TCP/IP conceptual model?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'The standard TCP/IP model has 4 layers (Application, Transport, Internet, Network Access).',
        options: [{ text: '4', correct: true }]
      },
      {
        text: 'Which join returns all rows when there is a match in either left or right table?',
        type: 'mcq', difficulty: 'medium', explanation: 'FULL OUTER JOIN merges both tables, returning matches or nulls for non-matches.',
        options: [{ text: 'Full Outer Join', correct: true }, { text: 'Inner Join', correct: false }, { text: 'Left Join', correct: false }, { text: 'Right Join', correct: false }]
      },
      {
        text: 'UDP is a connection-oriented transport protocol.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. UDP is connectionless and unreliable; TCP is connection-oriented and reliable.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What is the standard size of an IPv4 address in bits?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'IPv4 addresses are 32 bits long (4 octets).',
        options: [{ text: '32', correct: true }]
      },
      {
        text: 'Which scheduling algorithm is non-preemptive by definition?',
        type: 'mcq', difficulty: 'medium', explanation: 'First-Come, First-Served (FCFS) runs processes to completion without interruption.',
        options: [{ text: 'FCFS', correct: true }, { text: 'Round Robin', correct: false }, { text: 'Shortest Remaining Time First', correct: false }, { text: 'Priority Preemptive', correct: false }]
      },
      {
        text: 'In DBMS, ACID properties stand for Atomicity, Consistency, Isolation, and Durability.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. These properties guarantee reliable transaction processing.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which network topology connects all devices to a central hub?',
        type: 'mcq', difficulty: 'easy', explanation: 'Star topology routes all traffic through a central switch or hub.',
        options: [{ text: 'Star', correct: true }, { text: 'Mesh', correct: false }, { text: 'Ring', correct: false }, { text: 'Bus', correct: false }]
      },
      {
        text: 'What is the standard size of an IPv6 address in bits?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'IPv6 addresses are 128 bits (16 octets) long.',
        options: [{ text: '128', correct: true }]
      },
      {
        text: 'IP is a reliable network protocol.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. IP is a best-effort, connectionless, and unreliable protocol; reliability is handled at higher layers (TCP).',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which testing level checks if individual modules combine correctly?',
        type: 'mcq', difficulty: 'medium', explanation: 'Integration testing focuses on checking data communication interfaces between modules.',
        options: [{ text: 'Integration Testing', correct: true }, { text: 'Unit Testing', correct: false }, { text: 'System Testing', correct: false }, { text: 'Acceptance Testing', correct: false }]
      },
      {
        text: 'Which database normal form requires all non-key attributes to be fully dependent on the primary key?',
        type: 'mcq', difficulty: 'hard', explanation: '2NF removes partial dependency, making all columns depend on the entire primary key.',
        options: [{ text: '2NF', correct: true }, { text: '1NF', correct: false }, { text: '3NF', correct: false }, { text: 'BCNF', correct: false }]
      },
      {
        text: 'What is the default port number of HTTPS?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'HTTPS secure connection uses port 443.',
        options: [{ text: '443', correct: true }]
      },
      {
        text: 'Virtual memory allows execution of processes that are not completely in main memory.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Virtual memory maps physical RAM to disk space to simulate larger memory.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which page replacement algorithm suffers from Beladys Anomaly?',
        type: 'mcq', difficulty: 'hard', explanation: 'FIFO (First-In-First-Out) can exhibit more page faults when page frame allocation increases.',
        options: [{ text: 'FIFO', correct: true }, { text: 'LRU', correct: false }, { text: 'Optimal', correct: false }, { text: 'LFU', correct: false }]
      }
    ]
  },

  // 10. Programming
  'programming': {
    subject: { name: 'Programming Languages (Python & Java)', slug: 'programming-langs', icon: '💻', color: '#10B981', life_stage_slug: 'career-skills' },
    topics: ['Java OOP Concepts', 'Python Syntax & Lists', 'C++ Memory & Pointers', 'Web Technologies'],
    questions: [
      {
        text: 'Which keyword is used to prevent method overriding in Java?',
        type: 'mcq', difficulty: 'medium', explanation: 'The "final" keyword prevents subclasses from overriding a parent method.',
        options: [{ text: 'final', correct: true }, { text: 'static', correct: false }, { text: 'abstract', correct: false }, { text: 'private', correct: false }]
      },
      {
        text: 'What is the correct output of print(type([])) in Python?',
        type: 'mcq', difficulty: 'easy', explanation: '[] creates a list object, which has the type class "list".',
        options: [{ text: "<class 'list'>", correct: true }, { text: "<class 'array'>", correct: false }, { text: "<class 'tuple'>", correct: false }, { text: "<class 'dict'>", correct: false }]
      },
      {
        text: 'Which operator is used to de-reference a pointer in C++?',
        type: 'mcq', difficulty: 'easy', explanation: 'The asterisk (*) operator accesses the value at the address pointed to.',
        options: [{ text: '*', correct: true }, { text: '&', correct: false }, { text: '->', correct: false }, { text: '.', correct: false }]
      },
      {
        text: 'What keyword is used to inherit a class in Java?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'The "extends" keyword establishes subclass inheritance.',
        options: [{ text: 'extends', correct: true }]
      },
      {
        text: 'In Python, lists are immutable data structures.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Lists can be modified in-place; tuples are immutable.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which of the following is NOT a access modifier in C++?',
        type: 'mcq', difficulty: 'easy', explanation: 'internal is not a C++ modifier; C++ has public, private, and protected.',
        options: [{ text: 'internal', correct: true }, { text: 'public', correct: false }, { text: 'private', correct: false }, { text: 'protected', correct: false }]
      },
      {
        text: 'What is the extension of compiled Java bytecode files?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Java compiler output is stored in .class files.',
        options: [{ text: 'class', correct: true }, { text: '.class', correct: true }]
      },
      {
        text: 'What is the time complexity of appending an element to a Python list on average?',
        type: 'mcq', difficulty: 'medium', explanation: 'Amortized time complexity of list append is O(1) due to pre-allocation.',
        options: [{ text: 'O(1)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(log n)', correct: false }, { text: 'O(n²)', correct: false }]
      },
      {
        text: 'JavaScript is a statically typed programming language.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. JavaScript is dynamically typed; variables bind to values at runtime.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'How do you create a function in Python? (enter keyword)',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Use the "def" keyword to define functions.',
        options: [{ text: 'def', correct: true }]
      },
      {
        text: 'Which constructor is called when an object is created without arguments in Java?',
        type: 'mcq', difficulty: 'easy', explanation: 'The default or no-arg constructor handles unparameterized instantiations.',
        options: [{ text: 'Default Constructor', correct: true }, { text: 'Parameterized Constructor', correct: false }, { text: 'Copy Constructor', correct: false }, { text: 'Static Constructor', correct: false }]
      },
      {
        text: 'Multiple inheritance is supported directly in Java via classes.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. Java only supports single class inheritance, but permits multiple interface implementation to prevent diamond problems.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which HTTP method is typically used to update resource details?',
        type: 'mcq', difficulty: 'easy', explanation: 'PUT/PATCH methods modify resources; GET reads; POST creates; DELETE removes.',
        options: [{ text: 'PUT', correct: true }, { text: 'GET', correct: false }, { text: 'POST', correct: false }, { text: 'DELETE', correct: false }]
      },
      {
        text: 'What is the default value of local variables in Java?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Local variables are not initialized with default values; they must be explicitly initialized before use.',
        options: [{ text: 'none', correct: true }, { text: 'undefined', correct: true }, { text: 'garbage', correct: true }]
      },
      {
        text: 'In C++, variables declared inside functions are stored on the heap by default.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Local variables live on the stack; heap allocation requires "new".',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which function opens a file in Python?',
        type: 'mcq', difficulty: 'easy', explanation: 'open() function returns a file handler.',
        options: [{ text: 'open()', correct: true }, { text: 'read()', correct: false }, { text: 'file()', correct: false }, { text: 'load()', correct: false }]
      },
      {
        text: 'What is the size of an int data type in Java?',
        type: 'mcq', difficulty: 'easy', explanation: 'Java int is always 32 bits (4 bytes).',
        options: [{ text: '4 bytes', correct: true }, { text: '2 bytes', correct: false }, { text: '8 bytes', correct: false }, { text: '1 byte', correct: false }]
      },
      {
        text: 'What is the index of the first element in Python lists?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Python lists are 0-indexed.',
        options: [{ text: '0', correct: true }]
      },
      {
        text: 'HTML is a programming language.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. HTML is a markup language representing page structures.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which keyword in Python is used to import packages?',
        type: 'mcq', difficulty: 'easy', explanation: 'The "import" keyword loads modules.',
        options: [{ text: 'import', correct: true }, { text: 'require', correct: false }, { text: 'include', correct: false }, { text: 'using', correct: false }]
      }
    ]
  },

  // 11. Data Structures & Algorithms (DSA)
  'dsa': {
    subject: { name: 'Data Structures & Algorithms', slug: 'dsa', icon: '💻', color: '#4F46E5', life_stage_slug: 'career-skills' },
    topics: ['Arrays & Strings', 'Linked Lists', 'Time & Space Complexity', 'Stacks & Queues', 'Trees & Graphs'],
    questions: [
      {
        text: 'What is the time complexity of accessing an element in an array by its index?',
        type: 'mcq', difficulty: 'easy', explanation: 'Array indexing is O(1) because memory address is calculated directly.',
        options: [{ text: 'O(1)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(log n)', correct: false }, { text: 'O(n²)', correct: false }]
      },
      {
        text: 'What is the worst-case time complexity of binary search?',
        type: 'mcq', difficulty: 'medium', explanation: 'Binary search halves search space repeatedly, giving O(log n).',
        options: [{ text: 'O(log n)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(n log n)', correct: false }, { text: 'O(1)', correct: false }]
      },
      {
        text: 'Which sorting algorithm has the best average-case time complexity of O(n log n)?',
        type: 'mcq', difficulty: 'medium', explanation: 'Merge Sort guarantees O(n log n) even in worst-case scenarios.',
        options: [{ text: 'Merge Sort', correct: true }, { text: 'Bubble Sort', correct: false }, { text: 'Selection Sort', correct: false }, { text: 'Insertion Sort', correct: false }]
      },
      {
        text: 'A doubly linked list node contains how many pointer fields?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'A doubly linked list node contains 2 pointers: next and prev.',
        options: [{ text: '2', correct: true }]
      },
      {
        text: 'Breadth-First Search (BFS) is typically implemented using a Queue.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. BFS uses FIFO queue structures to explore nodes level-by-level.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which data structure follows LIFO (Last In First Out)?',
        type: 'mcq', difficulty: 'easy', explanation: 'A stack follows LIFO; a queue follows FIFO.',
        options: [{ text: 'Stack', correct: true }, { text: 'Queue', correct: false }, { text: 'Array', correct: false }, { text: 'Tree', correct: false }]
      },
      {
        text: 'What is the time complexity of searching in a balanced Binary Search Tree (BST)?',
        type: 'mcq', difficulty: 'medium', explanation: 'Balanced trees have height log n, so search is O(log n).',
        options: [{ text: 'O(log n)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(1)', correct: false }, { text: 'O(n log n)', correct: false }]
      },
      {
        text: 'What is the worst-case space complexity of Depth-First Search (DFS) on a tree of height h?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'DFS uses call stack proportional to maximum depth, so space is O(h).',
        options: [{ text: 'O(h)', correct: true }, { text: 'h', correct: true }]
      },
      {
        text: 'Quick Sort is a stable sorting algorithm.',
        type: 'true_false', difficulty: 'medium', explanation: 'False. Quick Sort can swap equal elements out of relative order during partitioning.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'In a hash table of size 10 resolving collisions by chaining, what is the worst-case search time complexity?',
        type: 'mcq', difficulty: 'hard', explanation: 'If all items map to same bucket, search degenerates to list traversal of length n — O(n).',
        options: [{ text: 'O(n)', correct: true }, { text: 'O(1)', correct: false }, { text: 'O(log n)', correct: false }, { text: 'O(10)', correct: false }]
      },
      {
        text: 'What is the space complexity of an in-place iterative reversal of a linked list?',
        type: 'mcq', difficulty: 'medium', explanation: 'In-place iteration only updates pointers, consuming O(1) auxiliary space.',
        options: [{ text: 'O(1)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(log n)', correct: false }, { text: 'O(n²)', correct: false }]
      },
      {
        text: 'A tree is a connected acyclic graph.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. A tree is defined as a graph with no cycles, where all vertices are connected.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which traversal visits BST nodes in sorted ascending order?',
        type: 'mcq', difficulty: 'medium', explanation: 'In-order traversal (Left, Root, Right) visits nodes in ascending key order.',
        options: [{ text: 'In-order', correct: true }, { text: 'Pre-order', correct: false }, { text: 'Post-order', correct: false }, { text: 'Level-order', correct: false }]
      },
      {
        text: 'How many edges are in a tree with 15 vertices?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Any tree of n nodes has exactly n-1 edges. 15 - 1 = 14.',
        options: [{ text: '14', correct: true }]
      },
      {
        text: 'Hashmaps do not allow duplicate keys.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Maps store key-value pairs where keys must remain unique.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which of the following algorithms solves the single-source shortest path problem on graphs with negative weights?',
        type: 'mcq', difficulty: 'hard', explanation: 'Bellman-Ford handles negative weights; Dijkstras fails or loops infinitely.',
        options: [{ text: 'Bellman-Ford', correct: true }, { text: 'Dijkstra', correct: false }, { text: 'Prim', correct: false }, { text: 'Kruskal', correct: false }]
      },
      {
        text: 'What is the time complexity of deleting a node in the middle of a Singly Linked List given a pointer to that node directly (without head)?',
        type: 'mcq', difficulty: 'hard', explanation: 'Copy next nodes data into target and delete next node — O(1).',
        options: [{ text: 'O(1)', correct: true }, { text: 'O(n)', correct: false }, { text: 'O(log n)', correct: false }, { text: 'O(n²)', correct: false }]
      },
      {
        text: 'How many stacks are required to implement a queue?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Exactly 2 stacks are needed to emulate FIFO queue behaviors (in and out stack).',
        options: [{ text: '2', correct: true }]
      },
      {
        text: 'In a complete binary tree of depth 3, what is the maximum number of leaves?',
        type: 'mcq', difficulty: 'medium', explanation: 'Depth 3 leaf level has 2^3 = 8 leaf nodes.',
        options: [{ text: '8', correct: true }, { text: '4', correct: false }, { text: '16', correct: false }, { text: '7', correct: false }]
      },
      {
        text: 'An adjacency matrix representation of a graph with V vertices requires O(V²) space.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. A V x V square matrix of booleans or weights is allocated.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      }
    ]
  },

  // 12. Aptitude
  'aptitude': {
    subject: { name: 'Quantitative Aptitude', slug: 'aptitude', icon: '🎯', color: '#F97316', life_stage_slug: 'career-skills' },
    topics: ['Time & Work', 'Percentages & Ratios', 'Speed & Distance', 'Profit & Loss'],
    questions: [
      {
        text: 'A can do a work in 15 days, and B in 30 days. How many days will they take working together?',
        type: 'mcq', difficulty: 'easy', explanation: '1/Total = 1/15 + 1/30 = 3/30 = 1/10 => 10 days.',
        options: [{ text: '10 days', correct: true }, { text: '8 days', correct: false }, { text: '12 days', correct: false }, { text: '15 days', correct: false }]
      },
      {
        text: 'What is 20% of 30% of 500?',
        type: 'mcq', difficulty: 'easy', explanation: '0.20 * 0.30 * 500 = 0.06 * 500 = 30.',
        options: [{ text: '30', correct: true }, { text: '45', correct: false }, { text: '15', correct: false }, { text: '60', correct: false }]
      },
      {
        text: 'A train 120m long passes a pole in 6 seconds. Find its speed in km/hr.',
        type: 'mcq', difficulty: 'medium', explanation: 'Speed = 120 / 6 = 20 m/s. In km/hr = 20 * 18/5 = 72 km/hr.',
        options: [{ text: '72 km/hr', correct: true }, { text: '60 km/hr', correct: false }, { text: '80 km/hr', correct: false }, { text: '90 km/hr', correct: false }]
      },
      {
        text: 'If the cost price of an article is Rs. 200 and selling price is Rs. 250, find the profit percentage.',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Profit = 50. Profit % = (50 / 200) * 100 = 25%.',
        options: [{ text: '25', correct: true }]
      },
      {
        text: 'The average of three numbers is 20. If two numbers are 15 and 25, find the third number.',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Sum = 3 * 20 = 60. 60 - 15 - 25 = 20.',
        options: [{ text: '20', correct: true }]
      },
      {
        text: 'The ratio of ages of Ram and Shyam is 3:4. If the sum of their ages is 28, find Rams age.',
        type: 'mcq', difficulty: 'easy', explanation: '3x + 4x = 28 => 7x = 28 => x = 4. Rams age = 3 * 4 = 12.',
        options: [{ text: '12', correct: true }, { text: '16', correct: false }, { text: '14', correct: false }, { text: '18', correct: false }]
      },
      {
        text: 'Find the simple interest on Rs. 1000 at 10% per annum for 2 years.',
        type: 'fill_blank', difficulty: 'easy', explanation: 'SI = P * R * T / 100 = 1000 * 10 * 2 / 100 = 200.',
        options: [{ text: '200', correct: true }]
      },
      {
        text: 'A sum of money doubles in 8 years at simple interest. The rate of interest is 12.5%.',
        type: 'true_false', difficulty: 'medium', explanation: 'SI = P. P = P * R * 8 / 100 => 8R = 100 => R = 12.5%.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'The length and breadth of a rectangle are in 5:3 ratio. If the perimeter is 32 cm, find the area in sq. cm.',
        type: 'mcq', difficulty: 'medium', explanation: '2(5x + 3x) = 32 => 16x = 32 => x = 2. Length = 10, Breadth = 6. Area = 60.',
        options: [{ text: '60', correct: true }, { text: '80', correct: false }, { text: '48', correct: false }, { text: '32', correct: false }]
      },
      {
        text: 'If 8 men can reap a field in 24 days, in how many days can 12 men reap the same field?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'M1*D1 = M2*D2 => 8 * 24 = 12 * D2 => D2 = 16.',
        options: [{ text: '16', correct: true }]
      },
      {
        text: 'The value of 2^10 is:',
        type: 'mcq', difficulty: 'easy', explanation: '2^10 = 1024.',
        options: [{ text: '1024', correct: true }, { text: '512', correct: false }, { text: '2048', correct: false }, { text: '256', correct: false }]
      },
      {
        text: 'A car covers a distance at 60 km/hr and returns at 40 km/hr. Find the average speed.',
        type: 'mcq', difficulty: 'medium', explanation: 'Avg Speed = 2xy/(x+y) = 2*60*40 / 100 = 48 km/hr.',
        options: [{ text: '48 km/hr', correct: true }, { text: '50 km/hr', correct: false }, { text: '45 km/hr', correct: false }, { text: '52 km/hr', correct: false }]
      },
      {
        text: 'A sum of money compounded annually at 10% interest takes 2 years to grow to Rs. 1210. Find the principal.',
        type: 'fill_blank', difficulty: 'medium', explanation: 'A = P(1+R/100)² => 1210 = P(1.1)² = P(1.21) => P = 1000.',
        options: [{ text: '1000', correct: true }]
      },
      {
        text: 'If x + 1/x = 3, then evaluate x² + 1/x².',
        type: 'fill_blank', difficulty: 'medium', explanation: '(x + 1/x)² = 9 => x² + 1/x² + 2 = 9 => x² + 1/x² = 7.',
        options: [{ text: '7', correct: true }]
      },
      {
        text: 'The probability of rolling a prime number on a standard 6-sided die is 1/2.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Prime numbers are 2, 3, 5 (3 outcomes out of 6) => 3/6 = 1/2.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'How many degrees does a clock hour hand rotate in 4 hours?',
        type: 'mcq', difficulty: 'easy', explanation: 'Hour hand rotates 360/12 = 30 degrees per hour. 30 * 4 = 120 degrees.',
        options: [{ text: '120 degrees', correct: true }, { text: '90 degrees', correct: false }, { text: '150 degrees', correct: false }, { text: '180 degrees', correct: false }]
      },
      {
        text: 'If a seller marks up goods by 20% and offers 10% discount, find the net profit percentage.',
        type: 'mcq', difficulty: 'medium', explanation: 'Effective profit = markup - discount - (markup*discount)/100 = 20 - 10 - 2 = 8%.',
        options: [{ text: '8%', correct: true }, { text: '10%', correct: false }, { text: '5%', correct: false }, { text: '12%', correct: false }]
      },
      {
        text: 'The value of 0.333... expressed as a fraction is 1/3.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. 0.333... is equal to 1/3.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Find the value of 5! (5 factorial).',
        type: 'fill_blank', difficulty: 'easy', explanation: '5! = 5 * 4 * 3 * 2 * 1 = 120.',
        options: [{ text: '120', correct: true }]
      },
      {
        text: 'What is the sum of first 10 odd numbers?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Sum of first n odd numbers is n². 10² = 100.',
        options: [{ text: '100', correct: true }]
      }
    ]
  },

  // 13. Career Skills
  'career-skills': {
    subject: { name: 'Career & Professional Skills', slug: 'career-skills', icon: '💼', color: '#A855F7', life_stage_slug: 'career-skills' },
    topics: ['Professional Writing', 'Communication Ethics', 'Resume & Profile building', 'Teamwork'],
    questions: [
      {
        text: 'Which of the following is the most professional email sign-off?',
        type: 'mcq', difficulty: 'easy', explanation: '"Best regards," is universally accepted in business communication.',
        options: [{ text: 'Best regards,', correct: true }, { text: 'Cheers,', correct: false }, { text: 'Thanks tons!', correct: false }, { text: 'Sent from my phone', correct: false }]
      },
      {
        text: 'What does "CC" stand for in email terminology?',
        type: 'mcq', difficulty: 'easy', explanation: 'CC stands for Carbon Copy, sending information copies to secondary recipients.',
        options: [{ text: 'Carbon Copy', correct: true }, { text: 'Customer Copy', correct: false }, { text: 'Core Connection', correct: false }, { text: 'Closed Communication', correct: false }]
      },
      {
        text: 'Which section should always be at the very top of a professional resume?',
        type: 'mcq', difficulty: 'easy', explanation: 'Contact Information (Name, email, phone) must be visible first.',
        options: [{ text: 'Contact Information', correct: true }, { text: 'Hobbies', correct: false }, { text: 'References', correct: false }, { text: 'Projects list', correct: false }]
      },
      {
        text: 'What does the acronym STAR stand for in behavioral interview preparation?',
        type: 'mcq', difficulty: 'medium', explanation: 'STAR stands for Situation, Task, Action, Result.',
        options: [{ text: 'Situation, Task, Action, Result', correct: true }, { text: 'Skills, Tasks, Achievements, Reviews', correct: false }, { text: 'System, Tools, Aptitude, Response', correct: false }, { text: 'Status, Target, Ability, Rating', correct: false }]
      },
      {
        text: 'In writing a resume, it is best to use active verbs instead of passive phrases.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Action verbs like "led", "developed", "increased" sound strong.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the recommended maximum page length for an entry-level resume?',
        type: 'fill_blank', difficulty: 'easy', explanation: '1 page is standard for entry-level profiles.',
        options: [{ text: '1', correct: true }]
      },
      {
        text: 'Which social media platform is primarily designed for professional networking and job search?',
        type: 'mcq', difficulty: 'easy', explanation: 'LinkedIn connects professionals, employers, and candidates.',
        options: [{ text: 'LinkedIn', correct: true }, { text: 'Facebook', correct: false }, { text: 'Twitter', correct: false }, { text: 'Instagram', correct: false }]
      },
      {
        text: 'A chronological resume lists your work history starting with your most recent job.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Reverse chronological order is the most common format.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the term for the brief statement at the top of a resume summarizing your career goals?',
        type: 'mcq', difficulty: 'easy', explanation: 'A Career Objective or Summary statement outlines goals.',
        options: [{ text: 'Objective Statement', correct: true }, { text: 'Cover letter', correct: false }, { text: 'Executive bio', correct: false }, { text: 'Profile description', correct: false }]
      },
      {
        text: 'What is the acronym for the professional format used to write emails containing background, analysis, and recommendations?',
        type: 'fill_blank', difficulty: 'hard', explanation: 'BAR (Background, Action, Result) or SCQA (Situation, Complication, Question, Answer). Let-us accept BAR.',
        options: [{ text: 'BAR', correct: true }]
      },
      {
        text: 'During a presentation, making eye contact with the audience is important.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Eye contact builds trust and keeps the audience engaged.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which communication style is respectful of both yourself and others?',
        type: 'mcq', difficulty: 'medium', explanation: 'Assertive communication is direct, honest, and respectful of both parties.',
        options: [{ text: 'Assertive', correct: true }, { text: 'Aggressive', correct: false }, { text: 'Passive', correct: false }, { text: 'Passive-Aggressive', correct: false }]
      },
      {
        text: 'What does "BCC" stand for in emails?',
        type: 'mcq', difficulty: 'easy', explanation: 'Blind Carbon Copy hides secondary recipients from others.',
        options: [{ text: 'Blind Carbon Copy', correct: true }, { text: 'Business Carbon Copy', correct: false }, { text: 'Basic Carbon Copy', correct: false }, { text: 'Backup Carbon Copy', correct: false }]
      },
      {
        text: 'A functional resume focuses on skills and experience rather than chronological work history.',
        type: 'true_false', difficulty: 'medium', explanation: 'True. Functional formats highlight skill sets, useful for career changers.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'How many seconds does an average recruiter spend scanning a resume (enter number: 6, 30, 60)?',
        type: 'fill_blank', difficulty: 'medium', explanation: 'Recruiters scan a resume in 6 seconds on average.',
        options: [{ text: '6', correct: true }]
      },
      {
        text: 'Interrupting others during meetings demonstrates active listening.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Interrupting is unprofessional; active listening involves hearing out speakers.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'Which document is sent alongside a resume to introduce yourself and state interest in a role?',
        type: 'mcq', difficulty: 'easy', explanation: 'A cover letter introduces the candidate and details motivations.',
        options: [{ text: 'Cover Letter', correct: true }, { text: 'Reference Letter', correct: false }, { text: 'Offer Letter', correct: false }, { text: 'Portfolio', correct: false }]
      },
      {
        text: 'What type of skills are soft skills (e.g. teamwork, leadership)?',
        type: 'mcq', difficulty: 'easy', explanation: 'Interpersonal or behavioral skills are soft skills; technical skills are hard skills.',
        options: [{ text: 'Interpersonal', correct: true }, { text: 'Technical', correct: false }, { text: 'Academic', correct: false }, { text: 'Physical', correct: false }]
      },
      {
        text: 'Your email address on a resume should be professional.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Use first.last@domain.com instead of informal nicknames.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'What is the term for the brief pitch (30-60 seconds) summarizing your background and value?',
        type: 'mcq', difficulty: 'medium', explanation: 'An elevator pitch is a concise summary of your professional value.',
        options: [{ text: 'Elevator Pitch', correct: true }, { text: 'Sales Pitch', correct: false }, { text: 'Introduction', correct: false }, { text: 'Abstract', correct: false }]
      }
    ]
  },

  // 14. Interview Prep
  'interview-prep': {
    subject: { name: 'Technical & HR Interview Preparation', slug: 'interview-prep', icon: '🤝', color: '#14B8A6', life_stage_slug: 'interview-prep' },
    topics: ['HR Behavioral Questions', 'Coding Interview Logic', 'System Design Basics', 'Puzzles'],
    questions: [
      {
        text: 'If an interviewer asks: "What is your greatest weakness?", what is the best strategy?',
        type: 'mcq', difficulty: 'medium', explanation: 'Share a real weakness you are actively working to improve, showing self-awareness and initiative.',
        options: [{ text: 'Discuss a genuine skill gap and actions taken to improve it', correct: true }, { text: 'Say "I am a perfectionist and work too hard"', correct: false }, { text: 'Say "I do not have any weaknesses"', correct: false }, { text: 'List a critical job requirement as your weakness', correct: false }]
      },
      {
        text: 'Which OOP concept promotes reusability by allowing a subclass to obtain attributes of a superclass?',
        type: 'mcq', difficulty: 'easy', explanation: 'Inheritance allows child classes to inherit properties and methods from parent classes.',
        options: [{ text: 'Inheritance', correct: true }, { text: 'Polymorphism', correct: false }, { text: 'Encapsulation', correct: false }, { text: 'Abstraction', correct: false }]
      },
      {
        text: 'In a coding interview, what should you do first after hearing a problem description?',
        type: 'mcq', difficulty: 'medium', explanation: 'Clarify assumptions and constraints first to avoid solving the wrong problem.',
        options: [{ text: 'Clarify assumptions, inputs, and constraints', correct: true }, { text: 'Start writing code immediately', correct: false }, { text: 'Explain the most complex dynamic programming solution', correct: false }, { text: 'Ask if you can look up syntax online', correct: false }]
      },
      {
        text: 'Which OOP concept hides internal implementation details and only exposes essential features?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'Abstraction or Encapsulation hides details. Let-us accept Abstraction.',
        options: [{ text: 'Abstraction', correct: true }]
      },
      {
        text: 'It is appropriate to lie about your technical experience on a resume to get an interview.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. Integrity is key, and lying leads to direct disqualification during background checks or interviews.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'What does DRY stand for in software engineering principles?',
        type: 'mcq', difficulty: 'easy', explanation: 'DRY stands for "Don\'t Repeat Yourself", promoting modular code.',
        options: [{ text: "Don't Repeat Yourself", correct: true }, { text: 'Do Repeat Yourself', correct: false }, { text: 'Develop Reliable Yields', correct: false }, { text: 'Deploy Rapidly Yesterday', correct: false }]
      },
      {
        text: 'What is the term for a quick coding solution that is not optimal but correct?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'A brute force solution is correct but sub-optimal.',
        options: [{ text: 'brute force', correct: true }]
      },
      {
        text: 'What should you do if you do not know the answer to a technical question during an interview?',
        type: 'mcq', difficulty: 'medium', explanation: 'Admit it honestly, then explain how you would go about researching the answer.',
        options: [{ text: 'Admit you do not know, then explain how you would solve it', correct: true }, { text: 'Try to guess or bluff your way through', correct: false }, { text: 'Stay completely silent', correct: false }, { text: 'Complain that the question is unfair', correct: false }]
      },
      {
        text: 'An HR interview is just a formality and has no impact on selection.',
        type: 'true_false', difficulty: 'easy', explanation: 'False. HR interviews assess cultural fit, communication, and attitude, which are crucial.',
        options: [{ text: 'False', correct: true }, { text: 'True', correct: false }]
      },
      {
        text: 'How many pillars of Object-Oriented Programming (OOP) are there?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'There are 4 pillars: Encapsulation, Abstraction, Inheritance, and Polymorphism.',
        options: [{ text: '4', correct: true }]
      },
      {
        text: 'Which system architecture style splits applications into small, independent, communicating services?',
        type: 'mcq', difficulty: 'medium', explanation: 'Microservices architecture separates logic into small deployable units.',
        options: [{ text: 'Microservices', correct: true }, { text: 'Monolith', correct: false }, { text: 'Serverless', correct: false }, { text: 'Client-Server', correct: false }]
      },
      {
        text: 'Design patterns are general reusable solutions to commonly occurring software design problems.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Creational, Structural, and Behavioral patterns provide blueprints.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which protocol is stateless and forms the foundation of data communication on the World Wide Web?',
        type: 'mcq', difficulty: 'easy', explanation: 'HTTP (Hypertext Transfer Protocol) is a stateless client-server protocol.',
        options: [{ text: 'HTTP', correct: true }, { text: 'TCP', correct: false }, { text: 'FTP', correct: false }, { text: 'SMTP', correct: false }]
      },
      {
        text: 'What is the SQL command to delete all rows from a table without logging individual row deletions?',
        type: 'fill_blank', difficulty: 'hard', explanation: 'TRUNCATE table removes all rows quickly.',
        options: [{ text: 'TRUNCATE', correct: true }]
      },
      {
        text: 'SQL injection is a code injection technique used to attack data-driven applications.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. Malicious SQL statements are inserted into entry fields.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which indexing structure is most commonly used in relational databases for columns to speed up searches?',
        type: 'mcq', difficulty: 'medium', explanation: 'B-Trees (and B+ Trees) are standard for DB indexes.',
        options: [{ text: 'B-Tree', correct: true }, { text: 'Hash Table', correct: false }, { text: 'Binary Tree', correct: false }, { text: 'Linked List', correct: false }]
      },
      {
        text: 'What does JSON stand for?',
        type: 'mcq', difficulty: 'easy', explanation: 'JSON is JavaScript Object Notation.',
        options: [{ text: 'JavaScript Object Notation', correct: true }, { text: 'Java Syntax Object Network', correct: false }, { text: 'Joint Software Online Node', correct: false }, { text: 'Junction Standard Output Name', correct: false }]
      },
      {
        text: 'What is the Git command to push committed changes to remote repository?',
        type: 'fill_blank', difficulty: 'easy', explanation: 'git push uploads local commits to remote.',
        options: [{ text: 'push', correct: true }, { text: 'git push', correct: true }]
      },
      {
        text: 'REST APIs typically exchange data using XML or JSON.',
        type: 'true_false', difficulty: 'easy', explanation: 'True. REST APIs use standard content formats like JSON and XML.',
        options: [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      },
      {
        text: 'Which pattern defines a one-to-many dependency so that when one object changes state, dependents are notified?',
        type: 'mcq', difficulty: 'medium', explanation: 'The Observer pattern coordinates state notifications to dependents.',
        options: [{ text: 'Observer', correct: true }, { text: 'Singleton', correct: false }, { text: 'Factory', correct: false }, { text: 'Strategy', correct: false }]
      }
    ]
  }
};

async function seedAll() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  try {
    console.log('Clearing old quizzes, questions, subjects, and topics...');
    await db.run('DELETE FROM attempt_answers');
    await db.run('DELETE FROM quiz_attempts');
    await db.run('DELETE FROM leaderboard');
    await db.run('DELETE FROM quiz_questions');
    await db.run('DELETE FROM quizzes');
    await db.run('DELETE FROM options');
    await db.run('DELETE FROM questions');
    await db.run('DELETE FROM topics');
    await db.run('DELETE FROM user_subjects');
    await db.run('DELETE FROM subjects');

    console.log('Seeding subjects and topics...');

    for (const [stageSlug, categoryInfo] of Object.entries(CATEGORIES_DATA)) {
      const sub = categoryInfo.subject;

      // Get life stage ID
      const lifeStageRow = await db.get('SELECT id FROM life_stages WHERE slug = ?', [sub.life_stage_slug]);
      const stageId = lifeStageRow ? lifeStageRow.id : null;

      if (!stageId) {
        console.warn(`Life stage slug not found: ${sub.life_stage_slug}`);
        continue;
      }

      // Find grade id matching stage (fallback)
      const gradeRow = await db.get('SELECT id FROM grades WHERE life_stage_id = ? LIMIT 1', [stageId]);
      const gradeId = gradeRow ? gradeRow.id : null;

      // Insert subject
      const subRes = await db.run(
        `INSERT INTO subjects (name, slug, icon, color, life_stage_id, grade_id, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [sub.name, sub.slug, sub.icon, sub.color, stageId, gradeId]
      );
      const subjectId = subRes.lastID;

      console.log(`Seeding subject "${sub.name}" (ID: ${subjectId})...`);

      // Insert topics
      const topicIds = {};
      for (const tName of categoryInfo.topics) {
        const tSlug = tName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const topicRes = await db.run(
          `INSERT INTO topics (subject_id, name, slug) VALUES (?, ?, ?)`,
          [subjectId, tName, tSlug]
        );
        topicIds[tName] = topicRes.lastID;
      }

      // Insert questions
      const qIds = [];
      for (const q of categoryInfo.questions) {
        // Pick a topic randomly or cyclical
        const topicName = categoryInfo.topics[qIds.length % categoryInfo.topics.length];
        const topicId = topicIds[topicName];

        const qRes = await db.run(
          `INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation, is_active)
           VALUES (?, ?, ?, ?, ?, ?, 1)`,
          [topicId, subjectId, q.text, q.type, q.difficulty, q.explanation]
        );
        const questionId = qRes.lastID;
        qIds.push(questionId);

        // Insert options
        let sortOrder = 1;
        for (const opt of q.options) {
          await db.run(
            `INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES (?, ?, ?, ?)`,
            [questionId, opt.text, opt.correct ? 1 : 0, sortOrder++]
          );
        }
      }

      // Create a default mastery quiz for this category
      const quizTitle = `${sub.name} Mastery Quiz`;
      const quizDesc = `Test your comprehensive knowledge in ${sub.name} across different topics.`;
      
      const quizRes = await db.run(
        `INSERT INTO quizzes (title, description, subject_id, life_stage_id, grade_id, duration_seconds, total_marks, pass_percentage, negative_marking, negative_marks_per_wrong, max_attempts, difficulty, is_active, created_by)
         VALUES (?, ?, ?, ?, ?, 1200, 20.00, 40.00, 1, 0.25, 3, 'mixed', 1, 1)`,
        [quizTitle, quizDesc, subjectId, stageId, gradeId]
      );
      const quizId = quizRes.lastID;

      // Link questions
      let sortOrder = 1;
      for (const qId of qIds) {
        await db.run(
          `INSERT INTO quiz_questions (quiz_id, question_id, marks, sort_order) VALUES (?, ?, 1.00, ?)`,
          [quizId, qId, sortOrder++]
        );
      }

      console.log(`Created quiz "${quizTitle}" (ID: ${quizId}) with ${qIds.length} questions.`);
    }

    console.log('✅ All categories successfully seeded!');
  } catch (err) {
    console.error('Error seeding categories:', err);
  } finally {
    await db.close();
  }
}

seedAll();
