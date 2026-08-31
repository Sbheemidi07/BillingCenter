package gw.pcf.fundstracker

uses pcf.Multicurrency_SourceOfFundsPopup
uses pcf.Multicurrency_UseOfFundsPopup


/**
 * A helper class used in Multicurrency_FundsTrackerLV.pcf
 * and Multicurrency_FundsAllotmentLV.pcf
 */
@Export
class Multicurrency_FundsTrackerScreenHelper {
  /**
   * Given the {@link FundsTracker}'s type, navigate to
   * the corresponding popup
   *
   * @param fundsTracker FundsTracker to pass to the pcf popup
   */
  static function goToPopup(fundsTracker : FundsTracker) {
    if (fundsTracker typeis FundsUseTracker) {
      Multicurrency_UseOfFundsPopup.push(fundsTracker)
      return
    }
    Multicurrency_SourceOfFundsPopup.push(fundsTracker as FundsSourceTracker)
  }
}