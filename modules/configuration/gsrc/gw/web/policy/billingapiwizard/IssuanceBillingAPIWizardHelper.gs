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
class IssuanceBillingAPIWizardHelper extends BillingInstructionBillingAPIWizardHelper {

  construct(account : Account) {
    super(account)
  }

  override function buildMessage() : AnyType {
    var issuePolicyInfo = new gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo()
    issuePolicyInfo.sync(this)
    return issuePolicyInfo
  }

  override function execute(message : AnyType) : String {
    var transactionID = SequenceUtil.next(1000000000, "BillingAPITxn") as String
    return callUpdate(\b -> b.issuePolicyPeriod(message as gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo, transactionID))
  }

  public function createAndPopulateMessage() : gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo {
    return this.buildMessage() as gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo
  }
}

