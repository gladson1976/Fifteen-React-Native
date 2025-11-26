import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { SafeAreaView } from 'react-native-safe-area-context';
import ToastManager, { Toast } from 'toastify-react-native';
import PersistDataModel, { arrDifficulty, FifteenCell, fifteenPalette, PersistDataStats } from './fifteen.model';

const App = () => {
  const { width, height } = useWindowDimensions();
  const arrGrid = useRef<typeof FifteenCell[]>([]);
  const [displayGrid, setDisplayGrid] = useState<typeof FifteenCell[]>([]);
  const [renderGrid, setRenderGrid] = useState(false); // Dummy state to force re-render
  const persistData = useRef<any>(null);
  const fifteenTitle:string = 'Fifteen';
  const fifteenSize = useRef(4);
  const fifteenGridSize = useRef(Math.pow(fifteenSize.current, 2) - 1);
  const [display, setDisplay] = useState({
    fifteenViewport: (width * 0.9) * fifteenSize.current + (fifteenSize.current * 4) + 4,
    fifteenCellSize: Math.ceil((width * 0.9) / fifteenSize.current),
    fifteenHintSize: null,
    fifteenKeySize: null
  });
  const currentDifficulty = useRef<number | null>(null);
  const fifteenMoves = useRef(-1);
  const emptyCell = useRef(fifteenGridSize.current);
  const shuffledFlag = useRef(false);
  const tryShuffle = useRef(0)
  const shuffleTable = useRef<any[]>([]);
  const selectedDifficulty = useRef(2);
  const selectedPalette = useRef(3);
  const timer = useRef<number>(null);
  const fifteenTimer = useRef<number | null>(null);
  const pauseTimer = useRef(false);
  const [displayTimer, setDisplayTimer] = useState({
    displayHours: null,
    displayMinutes: null,
    displaySeconds: null
  });
  // const [isGameInProgress, setIsGameInProgress] = useState(false);
  const isGameInProgress = useRef(false);
  const isGameComplete = useRef(false);
  // const [newHighScore, setNewHighScore] = useState(false);
  // const [highscoreMessage, setHighScoreMessage] = useState<string>("");
  const [fifteenMessage, setFifteenMessage] = useState<string>("");
  const [fifteenPopupMessage, setFifteenPopupMessage] = useState<string[]>([]);
  
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const styles = StyleSheet.create({
    fifteenContainer: {
      display: 'flex',
      flex: 1,
      flexBasis: 'auto',
      justifyContent: 'flex-start',
      flexDirection: 'column',
      alignSelf: 'center',
      alignItems: 'center',
      height: height,
      width: width,
      backgroundColor: '#fff',
    },
    fifteenHeader: {
      display: 'flex',
      height: height * 0.06,
      width: width,
      margin: 2,
      alignContent: 'center',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomColor: '#000000',
      borderBottomWidth: 2,
      flexDirection: 'row',
    },
    fifteenHeaderText: {
      flex: 1,
      marginLeft: 10,
      color: '#000000',
      fontSize: 24,
      userSelect: 'none',
    },
    headerIcons: {
      flex: 1,
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      flexDirection: 'row',
      marginRight: 10,
    },
    fifteenSubHeader: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      height: '12%',
      width: '96%',
      margin: 4,
      marginBottom: 16,
      justifyContent: 'center',
    },
    fifteenSubHeaderSection: {
      width: '50%',
    },
    fifteenSubHeaderText: {
      marginTop: 16,
      marginLeft: 10,
      marginRight: 10,
      fontSize: 24,
      fontWeight: 'bold',
      userSelect: 'none',
    },
    fifteenWrapper: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      height: display.fifteenViewport,
      width: display.fifteenViewport,
      borderColor: '#000000',
      borderWidth: 2,
      marginTop: 4,
      backgroundColor: '#FFFFFF',
      justifyContent: 'center',
      alignItems: 'center',
    },
    fifteenTile: {
    	width: display.fifteenCellSize,
      height: display.fifteenCellSize,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: fifteenPalette[selectedPalette.current].bgcolor,
      borderRadius: 4,
      borderWidth: 1,
      margin: 2,
      borderColor: '#000000',
      userSelect: 'none',
    },
    fifteenTileEmpty: {
    	width: display.fifteenCellSize,
      height: display.fifteenCellSize,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
      borderWidth: 1,
      margin: 2,
      borderColor: 'transparent',
      userSelect: 'none',
    },
    fifteenTileWin: {
    	width: display.fifteenCellSize,
      height: display.fifteenCellSize,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
      borderWidth: 1,
      margin: 2,
      borderColor: 'transparent',
      userSelect: 'none',
      fontSize: 64,
    },
    fifteenFooter: {
      display: 'flex',
      height: height * 0.06,
      width: width,
      margin: 2,
      alignContent: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 32,
    },
    fifteenFooterText: {
      color: '#000000',
      fontSize: 24,
      userSelect: 'none',
    },
    fifteenText: {
      color: fifteenPalette[selectedPalette.current].color,
      fontSize: 24,
    },
    centeredView: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    modalView: {
      width: '90%',
      margin: 20,
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 35,
      alignItems: 'center',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      elevation: 5,
    },
    buttonContainer: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center', 
      justifyContent: 'flex-end',
      marginTop: 16,
    },
    iconButton: {
      padding: 10,
      borderRadius: 5,
    },
    button: {
      borderRadius: 4,
      padding: 8,
      elevation: 2,
      color: '#000',
      backgroundColor: '#2196F3',
      margin: 2,
      minWidth: 60,
    },
    buttonOpen: {
      backgroundColor: '#ef0735ff',
    },
    buttonClose: {
      backgroundColor: '#2196F3',
    },
    textStyle: {
      color: 'white',
      fontWeight: 'bold',
      textAlign: 'center',
    },
    modalText: {
      width: '100%',
      marginBottom: 15,
      textAlign: 'left',
      color: '#000',
    },
    modalHeadText: {
      width: '100%',
      marginBottom: 4,
      textAlign: 'left',
      color: '#000',
    },
    statsWrapper: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 8,
    },
    statsHeader: {
      fontWeight: 'bold',
      textAlign: 'center',
      fontSize: 14,
      marginBottom: 6,
      color: '#000',
      height: 18,
      width: '20%',
    },
    statsHeaderHext: {
      textAlign: 'center',
      fontSize: 14,
      marginBottom: 6,
      color: '#000',
      height: 18,
      width: '20%',
    },
    btn: {
      display: 'flex',
      fontWeight: 'bold',
      lineHeight: 1.5,
      color: '#212529',
      textAlign: 'center',
      verticalAlign: 'middle',
      cursor: 'pointer',
      userSelect: 'none',
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: 'transparent',
      borderStyle: 'solid',
      padding: 1,
      fontSize: 18,
      borderRadius: 4,
      // transition: color .15s ease-in-out,background-color .15s ease-in-out,border-color .15s ease-in-out,box-shadow .15s ease-in-out,
    },
    btnOutlinePrimary: {
      color: '#0d6efd',
      borderColor: '#0d6efd',
    },
    btnOutlineDanger: {
      color: '#dc3545',
      borderColor: '#dc3545',
    },
    dropdown: {
      height: 60,
      borderColor: 'gray',
      borderWidth: 0.5,
      borderRadius: 2,
      paddingHorizontal: 8,
      minWidth: 150,
      width: '90%',
    },
    icon: {
      marginRight: 5,
    },
    label: {
      position: 'absolute',
      backgroundColor: 'transparent',
      color: '#000',
      left: 22,
      top: 8,
      zIndex: 999,
      paddingHorizontal: 8,
      fontSize: 14,
    },
    placeholderStyle: {
      fontSize: 14,
    },
    itemTextStyle: {
      fontSize: 14,
      color: '#000',
    },
    itemContainerStyle: {
      padding: 4,
      height: 40,
      justifyContent: 'center',
    },
    selectedTextStyle: {
      fontSize: 12,
      fontWeight: 'bold',
      color: '#000',
    },
    iconStyle: {
      width: 16,
      height: 16,
    },
  });

  const nDArray = useCallback((...args:any[]) => {
    let arrX = new Array(args[0] || 0);
    if (args.length > 1) {
        let targs = Array.prototype.slice.call(args, 1);
        for(let i = 0; i < targs[0]; i++) {
            arrX[i] = nDArray.apply(this, targs);
        }
    }
    return arrX;
  }, []);

  const deepCopy = useCallback((obj: any) => {
    if (obj) {
      return JSON.parse(JSON.stringify(obj));
    }
    return PersistDataModel;
  }, []);

  const padLeft = useCallback((text: any, padChar: string, size: number): string => {
    return (String(padChar).repeat(size) + String(text)).substr((size * -1), size);
  }, []);

  const getCurrentDifficilty = useCallback(() => {
    arrDifficulty.map((value, index) => {
      if (value.fifteenSize === fifteenSize.current) {
        currentDifficulty.current = value.index - 1;
      }
    })
  }, [fifteenSize]);

  const showtimer = useCallback(() => {
    let dTimer = {
      displaySeconds: null,
      displayMinutes: null,
      displayHours: null
    };
    if (fifteenTimer.current !== -1) {
      dTimer.displaySeconds = padLeft(fifteenTimer.current % 60, '0', 2);
      dTimer.displayMinutes = (fifteenTimer.current - (fifteenTimer.current % 60)) / 60;
      dTimer.displayHours = padLeft((displayTimer.displayMinutes - (displayTimer.displayMinutes % 60)) / 60, '0', 2);
      dTimer.displayMinutes = padLeft(displayTimer.displayMinutes % 60, '0', 2);
    } else {
      // displayTimer.displayHours = displayTimer.displayMinutes = displayTimer.displaySeconds = padLeft(0, '0', 2);
      dTimer.displayHours = dTimer.displayMinutes = dTimer.displaySeconds = "--";
    }
    setDisplayTimer(dTimer);
  }, [displayTimer.displayMinutes, fifteenTimer, padLeft]);

  const convertTime = useCallback((seconds:number) => {
    let displaySeconds = null;
    let displayMinutes = null;
    let displayHours = null;
    displaySeconds = padLeft(seconds % 60, '0', 2);
    displayMinutes = (seconds - (seconds % 60)) / 60;
    displayHours = padLeft((displayMinutes - (displayMinutes % 60)) / 60, '0', 2);
    displayMinutes = padLeft(displayMinutes % 60, '0', 2);
    if (displayHours > 0) {
      return displayHours + ":" + displayMinutes + ":" + displaySeconds
    } else {
      return displayMinutes + ":" + displaySeconds
    }
  }, [padLeft]);

  const stopTimer = useCallback(() => {
    if (timer.current !== null) {
      clearInterval(timer.current);
      timer.current = null;
      setRenderGrid(!renderGrid); // Force re-render
    }
  }, [renderGrid]);

  const savePersistData = useCallback(async (saveGrid: boolean = true) => {
    persistData.current.palette = selectedPalette.current;
    persistData.current.difficluty = selectedDifficulty.current;
    if (saveGrid) {
      persistData.current.inProgress.movesDone = fifteenMoves.current;
      persistData.current.inProgress.playTime = fifteenTimer.current;
      persistData.current.inProgress.fifteenGrid = arrGrid.current;
    }

    try {
      await AsyncStorage.setItem("fifteenPersist", JSON.stringify(persistData.current));
    } catch (e) {
      console.log("Error saving data", e);
    }
  }, [arrGrid, fifteenMoves, fifteenTimer, persistData, selectedDifficulty, selectedPalette]);

  const startTimer = useCallback(() => {
    if (timer.current) {
      return;
    }
    timer.current = setInterval(() => {
        fifteenTimer.current = !pauseTimer.current
            ? (fifteenTimer.current !== null ? fifteenTimer.current + 1 : 1)
            : fifteenTimer.current;
        showtimer();
        savePersistData()
        setRenderGrid(!renderGrid);
      }, 1000);
  }, [renderGrid, savePersistData, showtimer]);

  // const toggleTimer = useCallback(() => {
  //   pauseTimer.current = !pauseTimer.current;
  // }, [pauseTimer]);

  const resetStats = useCallback(() => {
    persistData.current.fifteenStats = deepCopy(PersistDataStats);
    savePersistData(true);
    setRenderGrid(!renderGrid);
  }, [deepCopy, renderGrid, savePersistData]);

  const checkHighScores = useCallback(() => {
    let isBestTime = false;
    let isBestMove = false;
    if (persistData.current.fifteenStats.bestMove[currentDifficulty.current] === 0 || persistData.current.fifteenStats.bestMove[currentDifficulty.current] === null || persistData.current.fifteenStats.bestMove[currentDifficulty.current] > fifteenMoves.current) {
      persistData.current.fifteenStats.bestMove[currentDifficulty.current] = fifteenMoves.current;
      isBestMove = true;
    }
    if (persistData.current.fifteenStats.bestTime[currentDifficulty.current] === 0 || persistData.current.fifteenStats.bestTime[currentDifficulty.current] === null || persistData.current.fifteenStats.bestTime[currentDifficulty.current] > fifteenTimer.current) {
      persistData.current.fifteenStats.bestTime[currentDifficulty.current] = fifteenTimer.current;
      isBestTime = true;
    }
    savePersistData();
    if (isBestMove) {
      Toast.info('New Best Moves!', 'bottom');
    } else if (isBestTime) {
      Toast.info('New Best Time!', 'bottom');
    } else if (isBestMove && isBestTime) {
      Toast.info('New Best Score!', 'bottom');
    }
  }, [currentDifficulty, fifteenMoves, fifteenTimer, persistData, savePersistData]);

  const checkBoard = useCallback(() => {
    let checkCount = 0;
    if (!shuffledFlag.current) {
      tryShuffle.current++;
      return;
    }
    for(let i = 0; i < fifteenGridSize.current; i++) {
      if (shuffleTable.current[i] === (i + 1)) {
        checkCount++;
      }
    }
    if (checkCount >= fifteenGridSize.current) {
      // Win
      setFifteenMessage("You did it :)");
      isGameInProgress.current = false;
      isGameComplete.current = true;
      if (currentDifficulty.current !== null) {
        persistData.current.fifteenStats.gamesPlayed[currentDifficulty.current]++;
      }
      pauseTimer.current = true;
      stopTimer();
      shuffledFlag.current = false;
      checkHighScores();
    }
  }, [shuffledFlag, fifteenGridSize, tryShuffle, shuffleTable, persistData, currentDifficulty, stopTimer, checkHighScores]);

  const resizeViewport = useCallback(() => {
    let tempDisplay = deepCopy(display);
    let keySize = null;
    keySize = Math.floor((width * 0.9) / fifteenSize.current);
    tempDisplay.fifteenCellSize = keySize;
    tempDisplay.fifteenViewport = keySize * fifteenSize.current + (fifteenSize.current * 4) + 4;
    setDisplay(tempDisplay);
  }, [deepCopy, display, fifteenSize, width]);

  const loadPersistData = useCallback(async () => {
    let tempShuffle: any[] = [];
    
    try {
      const persistString = await AsyncStorage.getItem("fifteenPersist");
      persistData.current = persistString ? JSON.parse(persistString) : deepCopy(PersistDataModel);
    } catch(e) {
      console.log("Error loading data", e);
      persistData.current = deepCopy(PersistDataModel);
    }

    if (persistData.current) {
      selectedPalette.current = persistData.current.palette;
      selectedDifficulty.current = persistData.current.difficluty;
      fifteenMoves.current = persistData.current.inProgress.movesDone;
      fifteenTimer.current = persistData.current.inProgress.playTime;
      arrGrid.current = persistData.current.inProgress.fifteenGrid;
      isGameInProgress.current = false;
      pauseTimer.current = false;
      shuffledFlag.current = true;
      showtimer();
      setRenderGrid(!renderGrid); // Force re-render

      if (arrGrid.current) {
        fifteenSize.current = Math.sqrt(arrGrid.current ? arrGrid.current.length : 16);
        fifteenGridSize.current = Math.pow(fifteenSize.current, 2) - 1;
        getCurrentDifficilty();
        resizeViewport();

        arrGrid.current.map((value: any, index: number) => {
          tempShuffle.push(value.cellValue);
          if (value.cellValue === 0) {
            emptyCell.current = index;
          }
        });
        shuffleTable.current = tempShuffle;
        checkBoard();
      }

    }
  }, [checkBoard, deepCopy, getCurrentDifficilty, renderGrid, resizeViewport, showtimer]);

  const initFifteen = useCallback(() => {
    isGameInProgress.current = false;
    isGameComplete.current = false;
    setFifteenMessage("");
    fifteenMoves.current = 0;
    fifteenTimer.current = 0;
    fifteenSize.current = arrDifficulty[selectedDifficulty.current].fifteenSize;
    fifteenGridSize.current = Math.pow(fifteenSize.current, 2) - 1;
    currentDifficulty.current = selectedDifficulty.current;
    emptyCell.current = fifteenGridSize.current;
    resizeViewport();
    shuffledFlag.current = false;
    tryShuffle.current = 0;

    shuffleTable.current = new Array(fifteenGridSize.current + 1);
    for(let i = 1; i <= fifteenGridSize.current; i++) {
      shuffleTable.current[i - 1] = i;
    }
    shuffleTable.current[fifteenGridSize.current] = 0;
    pauseTimer.current = true;
  }, [fifteenGridSize, fifteenSize, resizeViewport, selectedDifficulty, shuffleTable]);

  const initGrid = useCallback(() => {
    let gridSize = Math.pow(fifteenSize.current, 2);
    let tempCell:typeof FifteenCell | undefined = undefined;
    let tempGrid = new Array(fifteenGridSize.current + 1);

    for(let i = 0; i < gridSize - 1; i++) {
      tempCell = deepCopy(FifteenCell);
      tempGrid[i] = tempCell;
      tempGrid[i].cellValue = i + 1;
    }
    tempCell = deepCopy(FifteenCell);
    tempGrid[fifteenGridSize.current] = tempCell;

    arrGrid.current = tempGrid;
  }, [fifteenSize, fifteenGridSize, deepCopy]);

  const cellSwap = useCallback((a, b) =>{
    let X = arrGrid.current[a];
    arrGrid.current[a] = arrGrid.current[b];
    arrGrid.current[b] = X;

    let Y = shuffleTable.current[a];
    shuffleTable.current[a] = shuffleTable.current[b];
    shuffleTable.current[b] = Y;

    fifteenMoves.current = fifteenMoves.current + 1;
  }, [arrGrid, shuffleTable, fifteenMoves]);

  const tryMove = useCallback((cellIndex: number) => {
    if (((emptyCell.current - 1 === cellIndex) && (emptyCell.current % fifteenSize.current !== 0)) ||
      ((emptyCell.current + 1 === cellIndex) && (emptyCell.current % fifteenSize.current !== fifteenSize.current - 1)) ||
      (emptyCell.current - fifteenSize.current === cellIndex) ||
      (emptyCell.current + fifteenSize.current === cellIndex)) {
      cellSwap(emptyCell.current, cellIndex);
      emptyCell.current = cellIndex;
      if (!shuffledFlag.current) {
        tryShuffle.current++;
      } else {
        checkBoard();
      }
      return;
    }
    
    if ((emptyCell.current % fifteenSize.current === cellIndex % fifteenSize.current) && (emptyCell.current !== cellIndex)) {
      if (emptyCell.current > cellIndex) { // Down
        for(let i = emptyCell.current - fifteenSize.current; i >= cellIndex; i = i - fifteenSize.current) {
          tryMove(emptyCell.current - fifteenSize.current);
        }
      } else { // Up
        for(let i = emptyCell.current + fifteenSize.current; i <= cellIndex; i = i + fifteenSize.current) {
          tryMove(emptyCell.current + fifteenSize.current);
        }
      }
    } 

    if ((Math.floor(emptyCell.current / fifteenSize.current) === Math.floor(cellIndex / fifteenSize.current)) && (emptyCell.current !== cellIndex)) {
      if (emptyCell.current > cellIndex) { // Right
        for(let i = emptyCell.current - 1; i >= cellIndex; i--) {
          tryMove(emptyCell.current - 1);
        }
      } else { // Left
        for(let i = emptyCell.current + 1; i <= cellIndex; i++) {
          tryMove(emptyCell.current + 1);
        }
      }
    }
  }, [cellSwap, checkBoard, emptyCell, fifteenSize, shuffledFlag, tryShuffle]);

  const shuffleBoard = useCallback(() => {
    shuffledFlag.current = false;
    while(tryShuffle.current < Math.pow(fifteenGridSize.current, 2)) {
      tryMove(Math.round((Math.random() * fifteenGridSize.current)));
    }
    tryShuffle.current = 0;
    shuffledFlag.current = true;
  }, [fifteenGridSize, tryMove, tryShuffle]);

  const moveFifteen = useCallback((cellIndex:number, moveSingle:boolean = false) => {
    if (isGameComplete.current) {
      return;
    }

    if (((emptyCell.current - 1 === cellIndex) && (emptyCell.current % fifteenSize.current !== 0)) ||
      ((emptyCell.current + 1 === cellIndex) && (emptyCell.current % fifteenSize.current !== fifteenSize.current - 1)) ||
      (emptyCell.current - fifteenSize.current === cellIndex) ||
      (emptyCell.current + fifteenSize.current === cellIndex)) {
      cellSwap(emptyCell.current, cellIndex);
      emptyCell.current = cellIndex;
      checkBoard();
      savePersistData();

      if (!isGameInProgress.current && !isGameComplete.current) {
        isGameInProgress.current = true;
        pauseTimer.current = false;
        startTimer();
      }
      setDisplayGrid(deepCopy(arrGrid.current));
      return;
    }

    if (moveSingle) {
      setDisplayGrid(deepCopy(arrGrid.current));
      return;
    }
    
    if ((emptyCell.current % fifteenSize.current === cellIndex % fifteenSize.current) && (emptyCell.current !== cellIndex)) {
      if (emptyCell.current > cellIndex) { // Down
        for(let i = emptyCell.current - fifteenSize.current; i >= cellIndex; i = i - fifteenSize.current) {
          moveFifteen(i);
        }
      } else { // Up
        for(let i = emptyCell.current + fifteenSize.current; i <= cellIndex; i = i + fifteenSize.current) {
          moveFifteen(i);
        }
      }
    }

    if ((Math.floor(emptyCell.current / fifteenSize.current) === Math.floor(cellIndex / fifteenSize.current)) && (emptyCell.current !== cellIndex)) {
      if (emptyCell.current > cellIndex) { // Right
        for(let i = emptyCell.current - 1; i >= cellIndex; i--) {
          moveFifteen(i);
        }
      } else { // Left
        for(let i = emptyCell.current + 1; i <= cellIndex; i++) {
          moveFifteen(i);
        }
      }
    }
    setDisplayGrid(deepCopy(arrGrid.current));
    return;
  }, [cellSwap, checkBoard, deepCopy, savePersistData, startTimer]);

  const setPalette = useCallback((paletteIndex) => {
    selectedPalette.current = paletteIndex;
    savePersistData();
    setRenderGrid(!renderGrid);
  }, [renderGrid, savePersistData]);

  const setDifficulty = useCallback((difficultyIndex) => {
    selectedDifficulty.current = difficultyIndex;
    savePersistData(true);
  }, [savePersistData]);

  const startNewFifteen = useCallback((cancelCurrentGame: boolean) => {
    if (cancelCurrentGame) {
      persistData.current.fifteenStats.gamesPlayed[currentDifficulty.current]++;
    }
    initFifteen();
    initGrid();
    shuffleBoard();
    stopTimer();
    showtimer();
    fifteenMoves.current = 0;
    setDisplayGrid(deepCopy(arrGrid.current));
    savePersistData(true);
  }, [deepCopy, initFifteen, initGrid, savePersistData, showtimer, shuffleBoard, stopTimer]);

  const newFifteen = useCallback(() => {
    pauseTimer.current = true;
    if (isGameInProgress.current) {
      setFifteenPopupMessage(["Start new Fifteen ?", "The current game will be lost !"]);
      setShowNewGameModal(true);
    } else {
      startNewFifteen(false);
    }
    setRenderGrid(!renderGrid); // Force re-render
  }, [isGameInProgress, renderGrid, startNewFifteen]);

  useEffect(() => {
    async function initialize() {
      await loadPersistData();
      resizeViewport();
      if (persistData.current.inProgress.fifteenGrid.length === 0) {
        newFifteen();
      }
      setDisplayGrid(deepCopy(arrGrid.current));
    }
    initialize();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.fifteenContainer}>
      <ToastManager width='80%' duration={5000} theme='dark' useModal={false} showCloseIcon={false} showProgressBar={false} />
      <View style={styles.fifteenHeader}>
        <Text style={styles.fifteenHeaderText}>{fifteenTitle}</Text>
        <View style={styles.headerIcons}>
          <Pressable key="new" onPress={() => { newFifteen(); }} style={[styles.iconButton]}>
            <FontAwesome name="refresh" size={24} color="black" />
          </Pressable>
          <Pressable key="settings" onPress={() => { pauseTimer.current = true; setShowSettingsModal(true); }} style={[styles.iconButton]}>
            <FontAwesome name="gears" size={24} color="black" />
          </Pressable>
          <Pressable key="stats" onPress={() => { pauseTimer.current = true; setShowStatsModal(true); }} style={[styles.iconButton]}>
            <FontAwesome name="bar-chart-o" size={24} color="black" />
          </Pressable>
          <Pressable key="help" onPress={() => { pauseTimer.current = true; setShowHelpModal(true); }} style={[styles.iconButton]}>
            <FontAwesome name="question-circle-o" size={24} color="black" />
          </Pressable>
        </View>
      </View>
      <View style={styles.fifteenSubHeader}>
        <View style={[styles.fifteenSubHeaderSection, { width: '60%', }]}>
          <View style={{flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center'}}>
            <FontAwesome name="star-o" size={24} color="black" style={styles.fifteenSubHeaderText} />
            <Text style={[styles.fifteenSubHeaderText, { fontSize: 20, }]}>{persistData.current && convertTime(persistData.current.fifteenStats.bestTime[persistData.current.difficluty])}</Text>
          </View>
          <View style={{flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center'}}>
            <FontAwesome name="star-o" size={24} color="black" style={styles.fifteenSubHeaderText} />
            <Text style={[styles.fifteenSubHeaderText, { fontSize: 20, }]}>{persistData.current && persistData.current.fifteenStats.bestMove[persistData.current.difficluty]}</Text>
          </View>          
        </View>
        <View style={[styles.fifteenSubHeaderSection, { width: '40%', }]}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <FontAwesome name="clock-o" size={24} color="black" style={styles.fifteenSubHeaderText} />
            {/* <Text style={[styles.fifteenSubHeaderText, { fontSize: 20, }]}>{convertTime(fifteenTimer.current)}</Text> */}
            <Text style={[styles.fifteenSubHeaderText, { fontSize: 20, }]}>{`${displayTimer.displayHours}:${displayTimer.displayMinutes}:${displayTimer.displaySeconds}`}</Text>
          </View>          
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Ionicons name="footsteps-outline" size={24} color="black" style={styles.fifteenSubHeaderText} />
            <Text style={[styles.fifteenSubHeaderText, { fontSize: 20, }]}>{fifteenMoves.current}</Text>
          </View>          
        </View>
      </View>
      <View style={styles.fifteenWrapper}>
        {displayGrid &&
          displayGrid.map((cell: { cellValue: number }, idx: number) =>
            cell.cellValue !== 0 ? (
              <Pressable key={idx} onPress={() => { moveFifteen(idx) }} style={[styles.fifteenTile]}>
                <Text style={styles.fifteenText}>{cell.cellValue}</Text>
              </Pressable>
            ) : !isGameComplete.current ? (
              <View key={idx} style={[styles.fifteenTileEmpty]} />
            ) : (
              <View key={idx} style={[styles.fifteenTileWin]}>
                <Text style={[styles.fifteenText, {fontSize: 40,}]}>{":)"}</Text>
              </View>
          )
        )}
      </View>
      <View style={styles.fifteenFooter}>
        {fifteenMessage !== "" &&
          <Text style={styles.fifteenFooterText}>{fifteenMessage}</Text>
        }
      </View>

      <Modal visible={showNewGameModal} transparent animationType="slide" onRequestClose={() => { pauseTimer.current = false; setShowNewGameModal(false); }}>
        <View style={styles.centeredView}>
            <View style={[styles.modalView, { padding: 16, }]}>
              <View style={[styles.modalText, { borderBottomWidth: 2, borderBottomColor: 'grey', } ]}>
                <Text style={{ width: '100%', marginBottom: 8, fontWeight: 'bold' }}>{fifteenTitle} - New</Text>
              </View>
              <Text style={styles.modalText}>{fifteenPopupMessage[0]}</Text>
              <Text style={styles.modalText}>{fifteenPopupMessage[1]}</Text>
              <View style={styles.buttonContainer}>
                <Pressable
                  style={[styles.button, styles.buttonOpen]}
                  onPress={() => { startNewFifteen(true); setShowNewGameModal(!showNewGameModal); }}>
                  <Text style={styles.textStyle}>Ok</Text>
                </Pressable>
                <Pressable
                  style={[styles.button, styles.buttonClose]}
                  onPress={() => { pauseTimer.current = false; setShowNewGameModal(!showNewGameModal); }}>
                  <Text style={styles.textStyle}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
      </Modal>

      <Modal visible={showSettingsModal} transparent animationType="slide" onRequestClose={() => { pauseTimer.current = false; setShowSettingsModal(false); }}>
        <View style={styles.centeredView}>
            <View style={[styles.modalView, { padding: 16, }]}>
              <View style={[styles.modalText, { borderBottomWidth: 2, borderBottomColor: 'grey', } ]}>
                <Text style={{ width: '100%', marginBottom: 8, fontWeight: 'bold' }}>{fifteenTitle} - Options</Text>
              </View>
              <View style={[styles.modalText, { flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', }]}>
                <Text style={{ width: '100%', marginBottom: 2, }}>Difficulty</Text>
                <Dropdown
                  style={[styles.dropdown,]}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  itemContainerStyle={styles.itemContainerStyle}
                  itemTextStyle={[styles.label, styles.itemTextStyle]}
                  iconStyle={styles.iconStyle}
                  data={arrDifficulty}
                  search={false}
                  maxHeight={300}
                  labelField="difficultyName"
                  valueField="fifteenSize"
                  placeholder="Difficulty"
                  value={fifteenSize.current}
                  onChange={(itemValue) => { setDifficulty(itemValue._index); fifteenSize.current = itemValue.fifteenSize; }}
                />
              </View>
              <View style={[styles.modalText, { flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', }]}>
                <View style={[styles.modalText, { flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', }}>
                    <Text style={{ width: 'auto', marginBottom: 8, marginRight: 12, }}>Palette</Text> <FontAwesome name="square" size={24} color={fifteenPalette[selectedPalette.current].bgcolor} style={{ width: 24, }} />
                  </View>
                  <Dropdown
                    style={[styles.dropdown,]}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemContainerStyle={styles.itemContainerStyle}
                    itemTextStyle={[styles.label, styles.itemTextStyle]}
                    iconStyle={styles.iconStyle}
                    data={fifteenPalette}
                    search={false}
                    maxHeight={300}
                    labelField="name"
                    valueField="index"
                    placeholder="Palette"
                    value={selectedPalette.current + 1}
                    onChange={(itemValue) => { setPalette(itemValue._index); }}
                  />
                </View>
              </View>

              <View style={styles.buttonContainer}>
                <Pressable
                  style={[styles.button, styles.buttonClose]}
                  onPress={() => { pauseTimer.current = false; setShowSettingsModal(false); }}>
                  <Text style={styles.textStyle}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
      </Modal>

      <Modal visible={showStatsModal} transparent animationType="slide" onRequestClose={() => { pauseTimer.current = false; setShowStatsModal(false); }}>
        <View style={styles.centeredView}>
            <View style={[styles.modalView, { padding: 16, }]}>
              <View style={[styles.modalText, { borderBottomWidth: 2, borderBottomColor: 'grey', } ]}>
                <Text style={{ width: '100%', marginBottom: 8, fontWeight: 'bold' }}>{fifteenTitle} - Stats</Text>
              </View>
              <View style={styles.statsWrapper}>
                <Text style={[styles.statsHeader, { width: '40%', textAlign: 'left', }]}>&nbsp;</Text>
                <Text style={[styles.statsHeader, { width: '40%',  marginBottom: 0, }]}>Best</Text>
                <Text style={[styles.statsHeader]}>&nbsp;</Text>
              </View>
              <View style={styles.statsWrapper}>
                <Text style={[styles.statsHeader, { width: '40%', textAlign: 'left', }]}>Difficulty</Text>
                <Text style={[styles.statsHeader]}>Time</Text>
                <Text style={[styles.statsHeader]}>Moves</Text>
                <Text style={[styles.statsHeader]}>Played</Text>
              </View>
              {persistData.current && arrDifficulty.map((difficulty, index) => (
                <View key={`stats-${index}`} style={styles.statsWrapper}>
                  <Text style={[styles.statsHeaderHext, { width: '40%', textAlign: 'left', }]}>{difficulty.difficultyName}</Text>
                  <Text style={[styles.statsHeaderHext]}>{convertTime(persistData.current.fifteenStats.bestTime[index])}</Text>
                  <Text style={[styles.statsHeaderHext]}>{persistData.current.fifteenStats.bestMove[index]}</Text>
                  <Text style={[styles.statsHeaderHext]}>{persistData.current.fifteenStats.gamesPlayed[index]}</Text>
                </View>
              ))}
              <View style={styles.buttonContainer}>
                <Pressable
                  style={[styles.button, styles.buttonOpen]}
                  onPress={() => { resetStats(); }}>
                  <Text style={styles.textStyle}>Reset Stats</Text>
                </Pressable>
                <Pressable
                  style={[styles.button, styles.buttonClose]}
                  onPress={() => { pauseTimer.current = false; setShowStatsModal(false); }}>
                  <Text style={styles.textStyle}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
      </Modal>

      <Modal visible={showHelpModal} transparent animationType="slide" onRequestClose={() => { pauseTimer.current = false; setShowHelpModal(false); }}>
        <View style={styles.centeredView}>
            <View style={[styles.modalView, { padding: 16, }]}>
              <View style={[styles.modalText, { borderBottomWidth: 2, borderBottomColor: 'grey', } ]}>
                <Text style={{ width: '100%', marginBottom: 8, fontWeight: 'bold' }}>{fifteenTitle} - Info</Text>
              </View>
              <Text style={[styles.modalHeadText, { fontWeight: 'bold', }]}>Objective and Gameplay</Text>
              <Text style={styles.modalText}>The game of fifteen consists of a grid of <Text style={{fontStyle: 'italic'}}>n</Text> rows and <Text style={{fontStyle: 'italic'}}>n</Text> columns with tiles from one to <Text style={{fontStyle: 'italic'}}>n{"\u00B2"}-1</Text> and an empty space.</Text>
              <Text style={[styles.modalHeadText, { fontWeight: 'bold', }]}>Objective</Text>
              <Text style={styles.modalText}>Arrange the tiles from one to <Text style={{fontStyle: 'italic'}}>n</Text> by moving the tiles up, down, left or right to the empty space.</Text>
              <Text style={[styles.modalHeadText, { fontWeight: 'bold', }]}>Gameplay</Text>
              <Text style={styles.modalText}>Click a tile adjacent to the empty space to either move it up, down, left or right depending on its position relative to the empty space.</Text>
              <Text style={styles.modalText}>Clicking on a tile not adjacent to the empty space, but in the same row or column as the empty space will move all the tiles preceding it either up, down, left or right.</Text>
              <View style={styles.buttonContainer}>
                <Pressable
                  style={[styles.button, styles.buttonClose]}
                  onPress={() => { pauseTimer.current = false; setShowHelpModal(false); }}>
                  <Text style={styles.textStyle}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
      </Modal>
    </SafeAreaView>
  );
};

export default App;