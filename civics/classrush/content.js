// =====================================================================
//  CONTENT FILE  –  this is the only file you edit for new chapters.
//  (On GitHub: open content.js, click the pencil icon, edit, commit.)
//
//  GAME_TITLE: the name shown on the menu.
//
//  CHAPTERS: a list. Each chapter has subtopics. Students pick a chapter,
//  then a topic (or "All topics mixed") on the menu.
//
//  Each SUBTOPIC has:
//    categories  – groups of short tile words. A round shows a clue like
//                  "Tap the GOODS" and the students tap 3-4 matching tiles
//                  among tiles from the OTHER category. Use 2 categories
//                  (the pair students must tell apart) with 7+ items each.
//    facts       – one-answer questions taken from the textbook.
//                    q        the question ("___" = the missing word)
//                    a        the right tile
//                    wrong    tiles that are plausible wrong answers
//                    alsoTrue (optional) words that would ALSO be correct;
//                             these are kept off the board
//    terms       – key vocabulary used to fill the rest of a fact board
//                  (need 10+ words)
// =====================================================================

const GAME_TITLE = "Class Rush";

const CHAPTERS = [
  {
    id: "civics1",
    title: "Civics 1",
    subtopics: [

      // ---------------------------------------------------------- 1-1
      {
        id: "goods-services",
        name: "Goods vs Services",
        blurb: "apples, cars… or haircuts, taxi rides…",
        categories: [
          { name: "Goods", clue: "Tap the GOODS",
            items: ["apples", "cars", "T-shirts", "shoes", "books", "bread", "bicycles"] },
          { name: "Services", clue: "Tap the SERVICES",
            items: ["haircuts", "taxi rides", "piano lessons", "bus rides", "dentist visits", "swimming lessons", "English lessons"] }
        ],
        facts: [
          { q: "Apples, cars, and T-shirts are ___.", a: "goods", wrong: ["services"], alsoTrue: ["commodities"] },
          { q: "Haircuts, taxi rides, and piano lessons are ___.", a: "services", wrong: ["goods"], alsoTrue: ["commodities"] },
          { q: "Commodities are goods and ___.", a: "services", wrong: ["income", "savings", "taxes"] },
          { q: "Commodities are ___ and services.", a: "goods", wrong: ["income", "savings", "taxes"] }
        ],
        terms: ["goods", "services", "commodities", "consumers", "producers", "money", "income",
                "expenditure", "taxes", "savings", "economy", "household"]
      },

      // ---------------------------------------------------------- 1-2
      {
        id: "consumers-producers",
        name: "Consumers vs Producers",
        blurb: "who buys? who makes?",
        categories: [
          { name: "Producers", clue: "Tap what PRODUCERS do",
            items: ["make commodities", "work on farms", "work in factories", "sell things in shops",
                    "exchange goods for money", "grow rice", "make cars"] },
          { name: "Consumers", clue: "Tap what CONSUMERS do",
            items: ["buy commodities", "pay money", "exchange money for goods", "buy apples",
                    "pay for a haircut", "buy a T-shirt", "pay for a taxi ride"] }
        ],
        facts: [
          { q: "We all buy commodities, so we are all ___.", a: "consumers", wrong: ["producers"] },
          { q: "Who makes commodities?", a: "producers", wrong: ["consumers"] },
          { q: "Who exchanges money for commodities?", a: "consumers", wrong: ["producers"] },
          { q: "Who exchanges commodities for money?", a: "producers", wrong: ["consumers"] },
          { q: "Where do producers sell commodities?", a: "shops", wrong: ["farms", "factories"] },
          { q: "Consumers buy commodities to make their lives comfortable and ___.", a: "convenient",
            wrong: ["expensive", "limitless"] }
        ],
        terms: ["consumers", "producers", "commodities", "farms", "factories", "shops", "money",
                "goods", "services", "comfortable", "households", "economy"]
      },

      // ---------------------------------------------------------- 1-4
      {
        id: "income-expenditure",
        name: "Income vs Expenditure",
        blurb: "money in or money out?",
        categories: [
          { name: "Income", clue: "Tap INCOME (money coming in)",
            items: ["salary", "profits", "money coming in", "a civil servant's pay", "a farmer's profits",
                    "a shopkeeper's profits", "a company employee's pay"] },
          { name: "Expenditure", clue: "Tap EXPENDITURE (money going out)",
            items: ["money going out", "buying lunch", "paying taxes", "paying for a taxi",
                    "social insurance", "buying a T-shirt", "piano lesson fees"] }
        ],
        facts: [
          { q: "Money that comes into households is ___.", a: "income", wrong: ["expenditure"],
            alsoTrue: ["salaries", "profits"] },
          { q: "Money that goes out of households is ___.", a: "expenditure", wrong: ["income"],
            alsoTrue: ["taxes", "social insurance"] },
          { q: "Company employees and civil servants get their income from ___.", a: "salaries",
            wrong: ["profits"] },
          { q: "Farmers and shopkeepers get their income from ___.", a: "profits", wrong: ["salaries"] },
          { q: "Families and people living alone have a household ___.", a: "economy",
            wrong: ["income", "expenditure"] }
        ],
        terms: ["income", "expenditure", "salaries", "profits", "savings", "taxes", "economy",
                "household", "money", "commodities", "deposits", "shares"]
      },

      // ---------------------------------------------------------- 1-5
      {
        id: "consumption",
        name: "Consumption vs Non-consumption",
        blurb: "commodities, or taxes & insurance?",
        categories: [
          { name: "Consumption", clue: "Tap CONSUMPTION expenditure",
            items: ["buying apples", "buying a car", "buying T-shirts", "paying for a haircut",
                    "taking a taxi", "piano lessons", "buying lunch"] },
          { name: "Non-consumption", clue: "Tap NON-CONSUMPTION expenditure",
            items: ["paying taxes", "income tax", "resident tax", "social insurance",
                    "health insurance", "pension payments", "insurance payments"] }
        ],
        facts: [
          { q: "Money that goes out to pay for commodities is ___ expenditure.", a: "consumption",
            wrong: ["non-consumption"] },
          { q: "Money that goes out to pay for taxes and social insurance is ___ expenditure.",
            a: "non-consumption", wrong: ["consumption"] },
          { q: "Consumption expenditure is money paid for ___.", a: "commodities",
            wrong: ["taxes", "social insurance"] },
          { q: "Money also goes out to pay for taxes and ___.", a: "social insurance",
            wrong: ["commodities", "savings", "deposits"] }
        ],
        terms: ["consumption", "non-consumption", "commodities", "taxes", "social insurance", "income",
                "expenditure", "savings", "deposits", "salaries", "profits", "money"]
      }

    ]
  }
];
