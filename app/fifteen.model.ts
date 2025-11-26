
const FifteenCell = {
    cellValue: 0,
}

const PersistDataFifteen = {
    movesDone: -1,
    playTime: 0,
    fifteenGrid: [],
}

const PersistDataStats = {
    gamesPlayed: [0, 0, 0, 0, 0],
    bestMove: [0, 0, 0, 0, 0],
    bestTime: [0, 0, 0, 0, 0],
}

const PersistDataModel = {
    palette: 0,
    difficluty: 2,
    twoColor: false,
    inProgress: PersistDataFifteen,
    fifteenStats: PersistDataStats,
}

const arrDifficulty = [
    {index: 1, difficultyName: "Child's Play (2x2)", fifteenSize: 2},
    {index: 2, difficultyName: "Small (3x3)", fifteenSize: 3},
    {index: 3, difficultyName: "Normal (4x4)", fifteenSize: 4},
    {index: 4, difficultyName: "Large (5x5)", fifteenSize: 5},
    {index: 5, difficultyName: "Insane (6x6)", fifteenSize: 6}
];

const fifteenPalette = [
    {index: 1, name: "Light", bgcolor: "#DDDDDD", color: "#000000"},
    {index: 2, name: "Dark", bgcolor: "#333333", color: "#FFFFFF"},
    {index: 3, name: "Blue", bgcolor: "#2095F6", color: "#000000"},
    {index: 4, name: "Red", bgcolor: "#FF5353", color: "#FFFFFF"},
    {index: 5, name: "Orange", bgcolor: "#FAA43A", color: "#000000"},
    {index: 6, name: "Green", bgcolor: "#3BB878", color: "#000000"},
    {index: 7, name: "Yellow", bgcolor: "#EEF093", color: "#000000"},
    {index: 8, name: "Purple", bgcolor: "#855FA8", color: "#FFFFFF"}
];

export default PersistDataModel;
export { arrDifficulty, FifteenCell, fifteenPalette, PersistDataFifteen, PersistDataStats };

