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
class RenewalBillingAPIWizardHelper extends IssuanceBillingAPIWizardHelper {
  var _priorTermNumber : Integer as PriorTermNumber
  var _priorPolicyNumber : String as PriorPolicyNumber

  construct(account : Account, prevPolicyPeriod : PolicyPeriod) {
    super(account)
    populateFromPreviousPolicyPeriod(prevPolicyPeriod)
  }

  override function buildMessage() : AnyType {
    var renewalInfo = new gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo()
    renewalInfo.sync(this)
    return renewalInfo
  }

  override function execute(message : AnyType) : String {
    var transactionID = SequenceUtil.next(1000000000, "BillingAPITxn") as String
    return callUpdate(\b -> b.renewPolicyPeriod(message as gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo, transactionID))
  }

  private function populateFromPreviousPolicyPeriod(prevPolicyPeriod : PolicyPeriod) {
    this.Currency = prevPolicyPeriod.MainCurrencyForCurrencyGroup
    this.OriginalCurrency = prevPolicyPeriod.MainCurrencyForCurrencyGroup
    //get the currencies for this instruction, based upon whether the policy period is single or multicurrency
    var currencyGroup = prevPolicyPeriod.getPolicyPeriodCurrencyGroup()
    this.ChargeCurrencies = currencyGroup != null
        ? currencyGroup.findAllCurrenciesInGroupBundleSensitive().toSet()
        : {prevPolicyPeriod.Currency}.toSet()
    this.PriorPolicyNumber = prevPolicyPeriod.PolicyNumber
    this.PolicyNumber = prevPolicyPeriod.PolicyNumber
    this.DBA = prevPolicyPeriod.DBA
    this.PolicyPerEffDate = prevPolicyPeriod.PolicyPerExpirDate.addDays(1)
    this.PolicyPerExpirDate = PolicyPerEffDate.addYears(1)
    this.LOBCode = prevPolicyPeriod.Policy.LOBCode
    this.AssignedRisk = prevPolicyPeriod.AssignedRisk
    this.RiskJurisdiction = prevPolicyPeriod.RiskJurisdiction
    this.UWCompany = prevPolicyPeriod.UWCompany
    this.Underwriter = prevPolicyPeriod.Underwriter
    this.SecurityZone = prevPolicyPeriod.SecurityZone
    this.RequireFinalAudit = prevPolicyPeriod.RequireFinalAudit
    this.BillingMethod = prevPolicyPeriod.BillingMethod
    this.OverridingPayerAccount = prevPolicyPeriod.OverridingPayerAccount
    this.PolicyPaymentPlan = prevPolicyPeriod.PaymentPlan
    this.OverridingInvoiceStream = prevPolicyPeriod.OverridingInvoiceStream
    this.DelinquencyPlan = prevPolicyPeriod.DelinquencyPlan
    this.ProducerCodeRoleEntries = prevPolicyPeriod.getProducerCodeRoleEntries(prevPolicyPeriod)
    this.Contacts = prevPolicyPeriod.Contacts.map(\elt -> elt.Contact)
    this.TermNumber = prevPolicyPeriod.TermNumber + 1
    this.PriorTermNumber = prevPolicyPeriod.TermNumber
    this.PCPolicyPublicID = prevPolicyPeriod.Policy.PCPublicID
  }

  public function createAndPopulateMessage() : gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo {
    return this.buildMessage() as gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo
  }
}

