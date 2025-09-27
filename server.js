import fetch from "node-fetch"; // npm install node-fetch
// import { calculateBestAgent } from "./CalculationofBestAgent.js";




// ----------------- Utility Function -----------------
function normalizeActName(name) {
  // Case 1: "Season 25 Act 5"
  let match = name.match(/Season\s+(\d+)\s+Act\s+(\d+)/i);
  if (match) return `${match[1]}-${match[2]}`;

  // Case 2: "V25: A5 Competitive"
  match = name.match(/V(\d+):\s*A(\d+)/i);
  if (match) return `${match[1]}-${match[2]}`;

  // Case 3: "V25: ACT V Competitive" (Roman numerals)
  match = name.match(/V(\d+):\s*ACT\s+([IVX]+)/i);
  if (match) {
    const romanToInt = { I:1, II:2, III:3, IV:4, V:5, VI:6, VII:7, VIII:8, IX:9, X:10 };
    return `${match[1]}-${romanToInt[match[2].toUpperCase()] || match[2]}`;
  }

  return name; // fallback
}

// ----------------- API Function -----------------
export async function getPlayerRank(playerName, tag) {
  try {
    const encodedName = encodeURIComponent(`${playerName}#${tag}`);
    const url = `https://api.tracker.gg/api/v2/valorant/standard/profile/riot/${encodedName}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        "Accept": "application/json",
      },
    });

    if (!res.ok) throw new Error(`API error: ${res.status}`);

    const data = await res.json();

    // 1. Get current season/act from metadata
    const currentSeason = data?.data?.metadata?.seasons[0].name;

    console.log(currentSeason)
    if (!currentSeason) throw new Error("Could not find current season");

    const currentSeasonKey = normalizeActName(currentSeason);

    // 2. Find matching segment in stats
    const segments = data?.data?.segments || [];
    let currentSegment = segments.find(seg => {
      const actName = seg.metadata?.name || seg.metadata?.shortName;
      return normalizeActName(actName) === currentSeasonKey;
    });

    // 3. Fallback: last competitive segment if no current Act stats
    if (!currentSegment) {
      currentSegment = segments.find(seg => seg.type === "competitive");
    }


    if (!currentSegment) throw new Error("No competitive stats found for this player");
    

    // 4. Extract rank
    const currentRank = currentSegment.stats?.rank?.metadata?.tierName || "Unranked";
    const peekRank = currentSegment.stats?.peakRank?.metadata?.tierName || "Unknown";
    const peekRankInSeason = currentSegment.stats?.peakRank?.metadata?.actName || "Unknown";
    const tierRating = currentSegment.stats?.trnPerformanceScore?.displayValue || "Unknown"
    const headShotPercentage = currentSegment.stats?.headshotsPercentage.displayValue || "Unknown"
    const accoutnLevel = data?.data?.metadata?.accountLevel || "Unknown"

      
      const agentSegments = segments.filter(seg => seg.type === "agent");


 agentSegments.forEach(seg => {
  const agentName = seg.metadata?.name || "Unknown"
  const matches = seg.stats?.matchesPlayed?.value || 0;
  const headshotPct = seg.stats?.headshotsPercentage?.displayValue || 0;
  const winPercentage = seg.stats?.matchesWinPct?.value || 0;
  const timePlayed = seg.stats?.timePlayed?.displayValue || 0;


  // console.log(agentName)
  // console.log(headshotPct);
  // console.log(timePlayed);

  // object for agents data
  const agentObject = {
        agent: agentName,
        matches: matches,
        headshotPct: headshotPct,
        winPercentage: (Math.round(winPercentage*100)/100),
        timePlayed: timePlayed
        // You would typically add other fields here too, like role, kd, etc.
    };

  //   console.log(agentObject)

  //   const singleAgentStats = [agentObject];

  // return singleAgentStats
});

    // const rankedResult = calculateBestAgent(singleAgentStats);
    // console.log(rankedResult);

    


      

    return {
      player: `${playerName}#${tag}`,
      currentSeason,
      rank: currentRank,
      PeakRank : peekRank, 
      in : peekRankInSeason,
      TierRating : tierRating,
      HeadshotPercentage : headShotPercentage,
      AccountLevel : accoutnLevel,

      
    };

  } catch (err) {
    console.error("Error:", err.message);
    return null;
  }
}

// module.export={
//   getPlayerRank
// }
// ----------------- Example Usage -----------------
(async () => {
  const result = await getPlayerRank("BLACKHAT", "3957");
  console.log(result);
})();
