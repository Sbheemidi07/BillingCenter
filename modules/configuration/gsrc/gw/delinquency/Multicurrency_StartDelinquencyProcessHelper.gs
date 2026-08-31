package gw.delinquency

uses gw.api.domain.delinquency.DelinquencyTarget

/**
 * Extends the {@link Multicurrency_StartDelinquencyProcessHelper}
 * <p>Provides a gosu implementation of isTargetAvailable as that function needs access
 * to {@link DelinquencyReason} typecode NotTaken in the customer layer </p>
 */
@Export
class Multicurrency_StartDelinquencyProcessHelper extends gw.api.web.delinquency.Multicurrency_StartDelinquencyProcessHelper {

  /**
   * The target is not available if any of the delinquency processes on it have the same
   * reason as the selected reason. Also NOTTAKEN reason is only appliable to policy periods
   *
   * @param target delinquency target holding delinquency processes to compare reason
   * @param reason delinquency reason to check on the target's delinquency processes
   * @return false if any delinquency process on the delinquency target have the selected reason
   */
  function isTargetAvailable(target : DelinquencyTarget, reason : DelinquencyReason) : boolean {
    if (reason == DelinquencyReason.TC_NOTTAKEN and target typeis Account) {
      return false
    }
    for (delinquencyProcess in target.DelinquencyProcesses) {
      if (delinquencyProcess.Reason == reason) {
        return false
      }
    }
    return true
  }
}