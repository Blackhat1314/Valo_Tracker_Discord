const WEIGHTS = {
    winPercentage: 0.40,
    headshotPct: 0.30,
    timePlayed: 0.30, // Directly uses the numeric timePlayed (hours)
    matches: 0.10
};




function calculateBestAgent(stats) {
    if (stats.length === 0) return [];

    // --- Step 3: Find Maximum Values for Normalization ---
    const maxValues = {
        matches: Math.max(...stats.map(a => a.matches)),
        winPercentage: Math.max(...stats.map(a => a.winPercentage)),
        headshotPct: Math.max(...stats.map(a => a.headshotPct)),
        timePlayed: Math.max(...stats.map(a => a.timePlayed)),
    };

    const scoredStats = stats.map(agent => {
        let normalizedScore = 0;

        // --- Step 4: Calculate Normalized Weighted Score ---
        // Normalized Metric = Agent Value / Max Value
        
        // 1. Win % Score (40%)
        normalizedScore += (agent.winPercentage / maxValues.winPercentage) * WEIGHTS.winPercentage;
        
        // 2. HS % Score (30%)
        normalizedScore += (agent.headshotPct / maxValues.headshotPct) * WEIGHTS.headshotPct;
        
        // 3. Time Played Score (30%)
        normalizedScore += (agent.timePlayed / maxValues.timePlayed) * WEIGHTS.timePlayed;


        // --- Step 5: Calculate Reliability Factor (R) ---
        // R = sqrt(Agent Matches / Max Matches). This is essential for low-game agents.
        const reliabilityFactor = Math.sqrt(agent.matches / maxValues.matches);

        // --- Step 6: Calculate Final Agent Performance Score (APS) ---
        // Formula: APS = (Weighted Score) * Reliability Factor
        const aps = (normalizedScore * reliabilityFactor * 100).toFixed(2); // Scale to 0-100

        return { 
            ...agent, 
            aps: parseFloat(aps), 
            reliabilityFactor: parseFloat(reliabilityFactor.toFixed(2)) 
        };
    });

    // --- Step 7: Sort and Rank ---
    scoredStats.sort((a, b) => b.aps - a.aps);

    scoredStats.forEach((agent, index) => {
        agent.rank = index + 1;
    });

    return scoredStats;
}


// module.exports = {
//     calculateBestAgent,
//     WEIGHTS
// };

