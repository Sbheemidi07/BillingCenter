package gw.policy

uses pcf.PolicyTransferDetail
uses pcf.ProducerTransferDetail

/**
 * A helper class used at the {@link pcf.Multicurrency_PolicyDetailHistory}
 * <p>Customers can choose to extend this class to override the behaviors or create more functionalities</p>
 */
@Export
class Multicurrency_PolicyDetailHistoryHelper {

  /**
   * Navigates to the PolicyTransferDetail screen for a PolicyTransferred or ProducerTransferred PolicyHistory
   *
   * @param Policy specific history event item
   */
  function goToTransferDetail(item : PolicyHistory) {
    var eventType = item.EventType
    if (eventType == TC_POLICYTRANSFERRED) {
      PolicyTransferDetail.go(item);
      return
    }
    if (eventType == TC_PRODUCERTRANSFERRED) {
      ProducerTransferDetail.go(item as ProducerPolicyHistory);
    }
  }

  /**
   * Returns true if the PolicyHistory item is a PolicyTransferred or ProducerTransferred event
   *
   * @param Policy specific history event item
   * @return true if the policy history is Policy Transferred or Producer Transferred
   */
  function isTransfer(item : PolicyHistory) : boolean {
    return (item.EventType == TC_POLICYTRANSFERRED || item.EventType == TC_PRODUCERTRANSFERRED)
  }
}