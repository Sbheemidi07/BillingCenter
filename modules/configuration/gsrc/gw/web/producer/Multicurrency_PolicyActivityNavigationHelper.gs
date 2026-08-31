package gw.web.producer

uses pcf.Multicurrency_AgencyBillPolicyDetailsPopup
uses pcf.Multicurrency_PolicySummary

/**
 * A helper class used in {@link pcf.Multicurrency_PolicyActivityLV}
 */
@Export
class Multicurrency_PolicyActivityNavigationHelper {

  /**
   * Directs UI to the appropriate policy detail screen depending on the policy period billing method
   *
   * @param policyPeriod to evaluate billing method type for directing to the policy details screen
   */
  function pushPolicyPeriodDetails(policyPeriod : PolicyPeriod) {
    if (policyPeriod.AgencyBill) {
      Multicurrency_AgencyBillPolicyDetailsPopup.push(policyPeriod)
    } else {
      Multicurrency_PolicySummary.push(policyPeriod)
    }
  }

}