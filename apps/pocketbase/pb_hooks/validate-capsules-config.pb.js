/// <reference path="../pb_data/types.d.ts" />
onRecordCreate((e) => {
  const capsulesConfig = e.record.get("capsules_config");
  
  // If capsules_config is provided, validate its structure
  if (capsulesConfig) {
    try {
      // Ensure it's an object with the expected structure
      if (typeof capsulesConfig !== 'object' || capsulesConfig === null) {
        throw new BadRequestError("capsules_config must be a valid JSON object");
      }
      
      // Validate baseDropRates if present
      if (capsulesConfig.baseDropRates) {
        const rates = capsulesConfig.baseDropRates;
        if (typeof rates !== 'object' || rates === null) {
          throw new BadRequestError("baseDropRates must be an object");
        }
        if (!('normal' in rates) || !('elite' in rates) || !('boss' in rates)) {
          throw new BadRequestError("baseDropRates must contain: normal, elite, boss");
        }
      }
      
      // Validate capsuleTypes if present
      if (capsulesConfig.capsuleTypes && Array.isArray(capsulesConfig.capsuleTypes)) {
        capsulesConfig.capsuleTypes.forEach((capsule, index) => {
          if (!capsule.name) {
            throw new BadRequestError("capsuleTypes[" + index + "] must have a name");
          }
          if (!capsule.rarity) {
            throw new BadRequestError("capsuleTypes[" + index + "] must have a rarity");
          }
          if (capsule.dropRates) {
            const dropRates = capsule.dropRates;
            if (!('boss' in dropRates) || !('elite' in dropRates) || !('normal' in dropRates)) {
              throw new BadRequestError("capsuleTypes[" + index + "].dropRates must contain: boss, elite, normal");
            }
          }
        });
      }
    } catch (err) {
      if (err instanceof BadRequestError) {
        throw err;
      }
      throw new BadRequestError("Invalid capsules_config structure: " + err.message);
    }
  }
  
  e.next();
}, "game_progress");

onRecordUpdate((e) => {
  const capsulesConfig = e.record.get("capsules_config");
  
  // If capsules_config is being updated, validate its structure
  if (capsulesConfig) {
    try {
      // Ensure it's an object with the expected structure
      if (typeof capsulesConfig !== 'object' || capsulesConfig === null) {
        throw new BadRequestError("capsules_config must be a valid JSON object");
      }
      
      // Validate baseDropRates if present
      if (capsulesConfig.baseDropRates) {
        const rates = capsulesConfig.baseDropRates;
        if (typeof rates !== 'object' || rates === null) {
          throw new BadRequestError("baseDropRates must be an object");
        }
        if (!('normal' in rates) || !('elite' in rates) || !('boss' in rates)) {
          throw new BadRequestError("baseDropRates must contain: normal, elite, boss");
        }
      }
      
      // Validate capsuleTypes if present
      if (capsulesConfig.capsuleTypes && Array.isArray(capsulesConfig.capsuleTypes)) {
        capsulesConfig.capsuleTypes.forEach((capsule, index) => {
          if (!capsule.name) {
            throw new BadRequestError("capsuleTypes[" + index + "] must have a name");
          }
          if (!capsule.rarity) {
            throw new BadRequestError("capsuleTypes[" + index + "] must have a rarity");
          }
          if (capsule.dropRates) {
            const dropRates = capsule.dropRates;
            if (!('boss' in dropRates) || !('elite' in dropRates) || !('normal' in dropRates)) {
              throw new BadRequestError("capsuleTypes[" + index + "].dropRates must contain: boss, elite, normal");
            }
          }
        });
      }
    } catch (err) {
      if (err instanceof BadRequestError) {
        throw err;
      }
      throw new BadRequestError("Invalid capsules_config structure: " + err.message);
    }
  }
  
  e.next();
}, "game_progress");