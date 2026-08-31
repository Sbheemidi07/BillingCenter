package gw.web.policy.billingapiwizard

uses gw.api.system.database.SequenceUtil
uses gw.xsd.w3c.xmlschema.types.complex.AnyType

/**
 * A utility class for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
class PolicyChangeBillingAPIWizardHelper extends BillingInstructionBillingAPIWizardHelper {

  var _specialHandling : typekey.SpecialHandling as SpecialHandling

  construct(account : Account, policyPeriod : PolicyPeriod) {
    super(account)
    populateFromPolicyPeriod(policyPeriod)
  }

  override function buildMessage() : AnyType {
    var policyChangeInfo = new gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo()
    policyChangeInfo.syncPolicyChange(this)
    return policyChangeInfo
  }

  override function execute(message : AnyType) : String {
    var transactionID = SequenceUtil.next(1000000000, "BillingAPITxn") as String
    return callUpdate(\b -> b.changePolicyPeriod(message as gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo, transactionID))
  }

  private function populateFromPolicyPeriod(policyPeriod : PolicyPeriod) {
    this.EditEffectiveDate = Date.Today
    //get the currencies for this instruction, based upon whether the policy period is single or multicurrency
    var currencyGroup = policyPeriod.getPolicyPeriodCurrencyGroup()
    this.ChargeCurrencies = currencyGroup != null
        ? currencyGroup.findAllCurrenciesInGroupBundleSensitive().toSet()
        : {policyPeriod.Currency}.toSet()
    this.PolicyNumber = policyPeriod.PolicyNumber
    this.PolicyPerEffDate = policyPeriod.PolicyPerExpirDate.addDays(1)
    this.PolicyPerExpirDate = PolicyPerEffDate.addYears(1)
    this.RiskJurisdiction = policyPeriod.RiskJurisdiction
    this.Contacts = policyPeriod.Contacts.map(\elt -> elt.Contact)
    this.TermNumber = policyPeriod.TermNumber
    this.PCPolicyPublicID = policyPeriod.Policy.PCPublicID
  }

  public function createAndPopulateMessage() : gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo {
    return this.buildMessage() as gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo
  }
}

