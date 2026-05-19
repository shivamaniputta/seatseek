/**
 * SeatSeek Simulation - Supported Train Dataset
 * DO NOT MODIFY existing server files. This is a new additive file.
 */

const COACH_CAPACITY = 113;

const TRAINS = [
  { trainNo: '12002', name: 'Shatabdi Express',        coaches: ['EOG','C1','C2','C3','C4','C5','C6','C7','C8','C9','EC','EOG'] },
  { trainNo: '12001', name: 'Shatabdi Express',        coaches: ['EOG','EC','C1','C2','C3','C4','C5','C6','C7','C8','EOG'] },
  { trainNo: '12951', name: 'Mumbai Rajdhani Express', coaches: ['EOG','H1','A1','A2','A3','B1','B2','B3','B4','B5','PC','S1','S2','EOG'] },
  { trainNo: '12952', name: 'Mumbai Rajdhani Express', coaches: ['EOG','S1','S2','PC','B1','B2','B3','B4','B5','A1','A2','A3','H1','EOG'] },
  { trainNo: '12301', name: 'Howrah Rajdhani Express', coaches: ['EOG','H1','A1','A2','B1','B2','B3','B4','PC','S1','S2','S3','EOG'] },
  { trainNo: '12302', name: 'Howrah Rajdhani Express', coaches: ['EOG','S1','S2','S3','PC','B1','B2','B3','B4','A1','A2','H1','EOG'] },
  { trainNo: '12627', name: 'Karnataka Express',       coaches: ['SLR','GEN','GEN','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S11','B1','B2','A1','HA1','GEN','SLR'] },
  { trainNo: '12628', name: 'Karnataka Express',       coaches: ['SLR','GEN','A1','HA1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S11','GEN','SLR'] },
  { trainNo: '12621', name: 'Tamil Nadu Express',      coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S11','S12','B1','B2','A1','HA1','GEN','SLR'] },
  { trainNo: '12622', name: 'Tamil Nadu Express',      coaches: ['SLR','GEN','HA1','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S11','S12','GEN','SLR'] },
  { trainNo: '12839', name: 'Chennai Mail',            coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','B1','B2','A1','GEN','SLR'] },
  { trainNo: '12840', name: 'Chennai Mail',            coaches: ['SLR','GEN','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','GEN','SLR'] },
  { trainNo: '12723', name: 'Telangana Express',       coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','S9','B1','B2','A1','GEN','SLR'] },
  { trainNo: '12724', name: 'Telangana Express',       coaches: ['SLR','GEN','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','S9','GEN','SLR'] },
  { trainNo: '12649', name: 'Sampark Kranti Express',  coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','B1','B2','A1','GEN','SLR'] },
  { trainNo: '12650', name: 'Sampark Kranti Express',  coaches: ['SLR','GEN','A1','B1','B2','S1','S2','S3','S4','S5','S6','GEN','SLR'] },
  { trainNo: '12295', name: 'Sanghamitra SF Express',  coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','B1','B2','A1','GEN','SLR'] },
  { trainNo: '12296', name: 'Sanghamitra SF Express',  coaches: ['SLR','GEN','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','GEN','SLR'] },
  { trainNo: '12611', name: 'Garib Rath Express',      coaches: ['EOG','G1','G2','G3','G4','G5','G6','G7','G8','G9','EOG'] },
  { trainNo: '12612', name: 'Garib Rath Express',      coaches: ['EOG','G9','G8','G7','G6','G5','G4','G3','G2','G1','EOG'] },
  { trainNo: '12760', name: 'Charminar Express',       coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','B1','A1','GEN','SLR'] },
  { trainNo: '12759', name: 'Charminar Express',       coaches: ['SLR','GEN','A1','B1','S1','S2','S3','S4','S5','S6','S7','S8','GEN','SLR'] },
  { trainNo: '12615', name: 'Grand Trunk Express',     coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','S9','B1','B2','A1','HA1','GEN','SLR'] },
  { trainNo: '12616', name: 'Grand Trunk Express',     coaches: ['SLR','GEN','HA1','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','S9','GEN','SLR'] },
  { trainNo: '22823', name: 'Rajdhani Express',        coaches: ['EOG','H1','A1','A2','B1','B2','B3','PC','S1','S2','EOG'] },
  { trainNo: '22824', name: 'Rajdhani Express',        coaches: ['EOG','S1','S2','PC','B1','B2','B3','A1','A2','H1','EOG'] },
  { trainNo: '12701', name: 'Hussainsagar Express',    coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','B1','A1','GEN','SLR'] },
  { trainNo: '12702', name: 'Hussainsagar Express',    coaches: ['SLR','GEN','A1','B1','S1','S2','S3','S4','S5','S6','S7','GEN','SLR'] },
  { trainNo: '12801', name: 'Purushottam Express',     coaches: ['SLR','GEN','S1','S2','S3','S4','S5','S6','S7','S8','B1','B2','A1','GEN','SLR'] },
  { trainNo: '12802', name: 'Purushottam Express',     coaches: ['SLR','GEN','A1','B1','B2','S1','S2','S3','S4','S5','S6','S7','S8','GEN','SLR'] },
];

const SUPPORTED_TRAIN_NOS = new Set(TRAINS.map(t => t.trainNo));

module.exports = { TRAINS, COACH_CAPACITY, SUPPORTED_TRAIN_NOS };
