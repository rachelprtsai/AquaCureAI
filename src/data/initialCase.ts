import { DiagnosisReport } from '../types/diagnosis';

export const INITIAL_USER_CASE: DiagnosisReport = {
  id: 'case-bedroom-bath-28yr',
  createdAt: '2026-11-05',
  caseTitle: '28年老屋主臥衛浴隔間外牆／窗檯下緣重度壁癌與滲漏水鑑定',
  houseAge: 28,
  locationCategory: '主臥室鄰衛浴隔間外牆與鋁窗檯下緣',
  userContext: '這面牆是主臥室靠近衛浴的外牆，屋齡大約 28 年。最近一兩個月開始油漆一直掉粉，摸起來微濕，特別是有人洗完澡後，牆角泛黃的水痕感覺會擴大。請幫我評估嚴重程度與維修步驟。',
  imagePath: '/public/assets/aistudio/_____f96f79e1.jpg',
  exterior_symptoms: {
    summary: '窗檯下方及裙樓踢腳區出現嚴重漆面起泡成片剝落，伴隨明顯水泥砂漿粉化、白華（毛狀氫氧化鈣）鹽類結晶析出，窗框接縫處可見深黑色黴斑聚集帶，牆身留有層疊泛黃水漬浸潤圈。',
    features: [
      {
        name: '黑黴斑聚集帶',
        location: '鋁窗框底座水平矽利康接縫與水泥交界處',
        description: '黑色點狀及片狀交錯之青黴/黑麴黴群落，顯示接縫長時間處於相對濕度 >80% 之飽和潮濕狀態。',
        severity: 'severe',
        x: 48,
        y: 81
      },
      {
        name: '漆面大面積起泡與脫皮',
        location: '窗檯下緣約 15~35 公分之粉刷面',
        description: '水氣自背後蒸發形成氣壓，水溶性乳膠漆膜喪失附著力，表層油漆如蛋殼般碎裂剝落並伴隨掉粉。',
        severity: 'severe',
        x: 72,
        y: 86
      },
      {
        name: '白華（壁癌）鹼性鹽晶析出',
        location: '剝落裸露之水泥砂漿粉刷層',
        description: '水分溶解混凝土內游離氧化鈣，蒸發時化為碳酸鈣白色絨毛結晶，水泥質地已嚴重脆化。',
        severity: 'critical',
        x: 35,
        y: 85
      },
      {
        name: '泛黃浸潤水漬擴散圈',
        location: '右下方踢腳板與牆體交接處',
        description: '水溶性雜質與鐵質隨水氣毛細作用往外擴散殘留的乾濕交界黃痕，洗澡後明顯泛潮。',
        severity: 'moderate',
        x: 82,
        y: 92
      },
      {
        name: '窗框底角水泥微裂縫',
        location: '窗檯左側陰角向外延伸處',
        description: '受熱脹冷縮與地震剪力影響產生的微裂縫，已成為外部雨水與內部凝結水之虹吸通道。',
        severity: 'moderate',
        x: 22,
        y: 83
      }
    ]
  },
  radar_scores: {
    moisture_saturation: 84,    // 潮濕滲透度（洗澡後有擴大，含水率估計已破 25%）
    efflorescence_severity: 88, // 表面粉化度（白華滿佈、水泥砂漿成粉狀）
    rebar_rust_risk: 42,        // 鋼筋結構受損風險（現階段主要在水泥粉刷保護層，尚未大面積爆筋膨脹）
    mold_hazard: 78,            // 居家黴菌致敏危害（窗檯黑黴釋放孢子，臥室床鋪易致敏引發氣喘）
    urgency_index: 85           // 修繕急迫度（衛浴暗漏常態滲水，需立即止水防止傷及RC結構）
  },
  root_cause_analysis: {
    primary_cause: '衛浴淋浴區地面/牆面防水層老化破損，洗澡用水沿地磚微縫及給排水暗管周邊滲透至背牆；加上窗框下緣矽利康老化雨水微漏雙重夾擊。',
    confidence_rating: '94% 高度確定',
    contributing_factors: [
      '屋齡 28 年已逾早期彈性水泥防水層（壽命約 10~15 年）耐受年限，衛浴防水層已硬化脆裂。',
      '使用者反饋「洗澡後水痕明顯擴大」，直接證實與鄰近衛浴間的淋浴用水存在即時滲流關聯。',
      '外側鋁窗檯接縫填縫劑彈性疲乏，暴雨迎風面雨水容易由窗框角毛細吸入，形成「內外雙向水氣夾攻」。',
      '紅磚/水泥砂漿牆體毛細孔隙大，水分子吸飽後向臥室乾燥側釋放蒸發，帶出大量鹼性游離鈣。'
    ],
    moisture_pathway: '衛浴淋浴噴濺水 → 磁磚接縫破損處 → 地磚下砂漿層蓄水 → 虹吸上升至隔間牆 → 穿透至臥室乾燥面窗檯下 → 遇空氣水分蒸發析出白華碳酸鈣。',
    structural_context: '28 年公寓加強磚造/RC混合隔間牆。若長期不管，水氣將進一步侵入隔間剪力樑或窗檯繫樑，導致內部鋼筋鈍化膜破壞、氧化膨脹爆裂，屆時維修成本將翻倍。'
  },
  repair_prescription: {
    phase_1: '【第一階段：止水與源頭阻斷】（首要關鍵！源頭不斷水，表面怎麼補都沒用）\n1. 衛浴端水管進行水壓打壓試驗（排除冷熱水給水暗管破裂）。\n2. 檢視衛浴淋浴間磁磚填縫泥，將發霉剝落處剔除，改以抗裂環氧樹脂（Epoxy）磁磚填縫劑重新密封。\n3. 衛浴門檻邊緣補打防霉耐候矽利康做「止水墩」包覆。\n4. 外牆鋁窗下緣重新割除舊矽利康，施打變性矽酮（MS Polymer）防水密封膠。',
    phase_2: '【第二階段：除鹼去霉與基底刮除】\n1. 配戴防護手套與 N95 口罩，用金屬寬刮刀及鋼絲刷，徹底刮除臥室受損牆面鬆脫漆膜，範圍需向外延伸 20~30 公分至無水漬之堅實水泥層。\n2. 針對黑色黴菌處，以 1:3 稀釋漂白水或專用去霉除菌劑濕敷 30 分鐘後刷洗並擦拭乾燥。\n3. 使用弱酸性壁癌專用除鹼清洗劑（如草酸溶液）刷塗中和游離鹼性鈣鹽，靜置起泡反應後清水洗淨擦乾，以工業風扇強制吹乾 48~72 小時使牆體含水率降至 8% 以下。',
    phase_3: '【第三階段：深層滲透結晶防水與透氣面漆】\n1. 於完全乾燥之水泥素地塗刷 2~3 道「無機矽酸質滲透結晶型防水塗料」（水氣遇矽酸質會生成針狀結晶體封堵毛細孔，抗正負水壓）。\n2. 批刮「抗鹼防潮抗裂補土」2 道整平打磨。\n3. 滾塗 1 道高耐鹼封閉底漆，強化附著力。\n4. 最後滾塗 2 道防霉透氣乳膠漆或珪藻土塗料，保留牆面透氣微孔。',
    difficulty_level: '建議專業泥作師傅',
    budget_range: 'NT$ 18,000 ~ 32,000',
    key_materials: [
      '矽酸質滲透結晶防水塗料（滲透深度達 3~5mm）',
      '變性矽酮 MS Polymer 耐候密封膠（窗框專用）',
      '環氧樹脂 Epoxy 耐磨耐酸鹼磁磚填縫劑',
      '高滲透抗鹼封底漆 + 防霉透氣抗菌乳膠漆'
    ],
    recommended_timeline: '整體工期約 4~6 工作天（含等待水泥水氣完全陰乾與養護期）',
    pro_tips: [
      '切忌直接塗油性水泥漆或貼壁紙遮蓋，這樣水氣被悶在內部只會加速水泥砂漿粉化並爛進鋼筋！',
      '施工前請至少 3 天避免使用該側衛浴重度沖水，讓牆體內部蓄積水份先行蒸散。',
      '驗收時使用木材/建築含水率針刺檢測儀，測量值低於 12% 才能施作最後面漆。'
    ]
  },
  audio_speech_script: '業主您好，我是老陳師傅。您這面牆已經是典型的「衛浴暗滲外溢型壁癌」，加上窗檯接縫漏水雙重影響！油漆起泡掉粉代表水氣天天在跑，黑黴菌更會影響呼吸道。第一步千萬別自己買漆硬刷，一定要先把衛浴磁磚填縫跟窗檯矽利康封死止水，讓牆體陰乾後上矽酸質結晶塗料，才能徹底斷根喔！'
};

export const PRESET_CASES: DiagnosisReport[] = [
  INITIAL_USER_CASE,
  {
    id: 'case-roof-slab-rebar',
    createdAt: '2026-11-04',
    caseTitle: '頂樓天花板鋼筋外露鏽蝕爆裂與黃色滲水漬',
    houseAge: 35,
    locationCategory: '頂樓客廳天花板中央及橫樑交界處',
    userContext: '連日梅雨季過後，頂樓天花板水泥塊突然剝落掉一塊，露出黑褐色生鏽鋼筋，周圍全是土黃色水痕。',
    imagePath: '/public/assets/aistudio/_____f96f79e1.jpg',
    exterior_symptoms: {
      summary: '頂板混凝土保護層爆裂脫落，主筋外露且有明顯層狀氧化鐵鏽斑，伴隨水泥塊剝落坑洞與水漬痕跡。',
      features: [
        {
          name: '鋼筋氧化膨脹爆裂',
          location: '天花板樓板橫向鋼筋處',
          description: '鋼筋生鏽體積膨脹 3~4 倍擠爆水泥保護層，結構承載力已受威脅。',
          severity: 'critical'
        },
        {
          name: '黃褐色鐵鏽滲流水痕',
          location: '裂縫滴水處下方',
          description: '含三氧化二鐵之酸性雨水沿裂縫流下沉積之黃漬。',
          severity: 'severe'
        }
      ]
    },
    radar_scores: {
      moisture_saturation: 90,
      efflorescence_severity: 65,
      rebar_rust_risk: 95,
      mold_hazard: 60,
      urgency_index: 96
    },
    root_cause_analysis: {
      primary_cause: '頂樓女兒牆與地面 PU 防水層硬化龜裂失效，雨水蓄積於洩水坡度不足處，滲入樓板造成鋼筋鏽蝕。',
      confidence_rating: '98% 極高確定',
      contributing_factors: [
        '頂樓戶外曝曬高溫，PU防水層老化脆化。',
        '排水孔淤積落葉引發積水倒灌。'
      ],
      moisture_pathway: '頂樓積水 → 地坪裂縫 → 樓板RC內部 → 侵蝕鋼筋 → 滴落室內天花板。',
      structural_context: '嚴重影響耐震能力，必須立即進行結構補強與全面外防水。'
    },
    repair_prescription: {
      phase_1: '頂樓戶外全面清除舊PU廢料，重鋪玻璃纖維網抗裂水性PU或橡化瀝青防水層，調整洩水坡度。',
      phase_2: '室內鋼筋除鏽至金屬白，塗刷紅丹防鏽底漆與阻鏽劑。',
      phase_3: '以環氧樹脂輕質砂漿（Epoxy Mortar）灌注修補披覆天花板坑洞，恢復結構保護厚度。',
      difficulty_level: '需專業防水工程團隊',
      budget_range: 'NT$ 45,000 ~ 75,000',
      key_materials: ['水性PU複合防水膠', '環氧樹脂輕質結構補強砂漿', '高分子阻鏽劑'],
      recommended_timeline: '工程約 7~10 天'
    },
    audio_speech_script: '這情況非常危急！鋼筋已經生鏽膨脹擠爆水泥了，這不是擦油漆能解決的，再拖下去整片水泥掉下來砸到人很危險。請馬上請專業泥作進行鋼筋除鏽防鏽砂漿補強，頂樓地面的防水層也一定要全面重做才能治本！'
  },
  {
    id: 'case-window-windward-storm',
    createdAt: '2026-11-02',
    caseTitle: '迎風面大雨鋁窗框轉角灌水與木作窗邊發黑',
    houseAge: 18,
    locationCategory: '客廳迎風向落地鋁門窗下角與踢腳木地板',
    userContext: '每次颱風或東北季風暴雨，鋁窗右下角就會狂冒水泡，木地板已經吸水發黑發臭。',
    imagePath: '/public/assets/aistudio/_____f96f79e1.jpg',
    exterior_symptoms: {
      summary: '鋁窗外框45度接角及牆面坎縫處矽利康開裂，木地板黑化翹曲，踢腳板發霉。',
      features: [
        {
          name: '窗框坎縫矽利康脫膠',
          location: '外牆窗框四周',
          description: '矽利康老化脫膠脫落，強風壓下雨水直接灌入。',
          severity: 'severe'
        }
      ]
    },
    radar_scores: {
      moisture_saturation: 78,
      efflorescence_severity: 45,
      rebar_rust_risk: 30,
      mold_hazard: 82,
      urgency_index: 75
    },
    root_cause_analysis: {
      primary_cause: '外框坎縫砂漿不密實產生空洞，且外側矽利康老化脫落，雨水在風壓下由窗邊毛細孔滲入。',
      confidence_rating: '92% 確定',
      contributing_factors: ['迎風面風壓大', '未設滴水線或洩水坡度反向'],
      moisture_pathway: '外牆迎風雨水 → 框邊縫隙 → 坎縫孔洞 → 滲入木地板。',
      structural_context: '短期損壞木地板裝潢與引發黴菌，長期侵蝕外牆水泥。'
    },
    repair_prescription: {
      phase_1: '外部窗框施作高壓灌注發泡止水劑填實坎縫孔洞，並重新施打耐候型變性矽利康。',
      phase_2: '室內拆除受潮腐爛木飾板，次氯酸水全面殺菌除霉並乾燥。',
      phase_3: '外牆窗楣增設鋁合金滴水壓條，室內牆面重新上抗鹼防水塗料。',
      difficulty_level: '建議專業泥作師傅',
      budget_range: 'NT$ 15,000 ~ 25,000',
      key_materials: ['疏水性聚氨酯高壓灌注發泡劑', '道康寧耐候矽利康', '鋁合金外牆滴水條'],
      recommended_timeline: '工程約 2~3 天'
    },
    audio_speech_script: '這是標準的窗框坎縫不實加上矽利康老化。雨水是乘著風壓直接灌進來的，先把爛掉的木頭拆開通風，外牆要重新打高壓灌注把窗框裡面的空洞灌滿，外面再打上一層耐候矽利康，暴雨就不會再滲水啦！'
  }
];
