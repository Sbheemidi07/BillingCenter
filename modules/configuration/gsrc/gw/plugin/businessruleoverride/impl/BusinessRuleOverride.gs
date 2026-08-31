package gw.plugin.businessruleoverride.impl

uses gw.api.database.Query
uses gw.plugin.businessruleoverride.IBusinessRuleOverride
uses typekey.Currency
uses entity.DelinquencyProcess
uses entity.InvoiceStream

@Export
class BusinessRuleOverride implements IBusinessRuleOverride {

  construct() {
  }

  override function compareOverrideRecordsForClosestMatch(currentMatch : BusinessRuleOverride,
                                                          potentialMatch : BusinessRuleOverride,
                                                          currency : Currency,
                                                          matchNonNullRecordCount : Integer,
                                                          potentialMatchNonNullRecordCount : Integer) : BusinessRuleOverride {
    return null
  }

  override function addCustomerQueryExtensionsForInvoiceFeeOverride(feeOverrideQuery : Query<FeeOverride>,
                                                                    accountInvoice : AccountInvoice,
                                                                    relatedPolicyPeriods : PolicyPeriod[]) {

  }

  override function addCustomerQueryExtensionsForPolicyPeriodFeeOverride(feeOverrideQuery : Query<FeeOverride>,
                                                                         policyPeriod : PolicyPeriod) {

  }

  override function addCustomerQueryExtensionsForAccountFeeOverride(feeOverrideQuery : Query<FeeOverride>,
                                                                    account : Account,
                                                                    relatedPolicyPeriods : PolicyPeriod[]) {

  }

  override function addCustomerQueryExtensionsForAccountDisbursementOverride(disbThresholdOverrideQuery : Query<DisbThresholdOverride>,
                                                                             account : Account,
                                                                             relatedPolicyPeriods : PolicyPeriod[],
                                                                             disbursementReason : Reason,
                                                                             thresholdOverrideType : ThresholdOverrideType) {

  }

  override function addCustomerQueryExtensionsForAccountLowBalanceThresholdOverride(lowBalThresholdOverrideQuery : Query<LowBalThresholdOverride>,
                                                                                    account : Account,
                                                                                    relatedPolicyPeriods : PolicyPeriod[]) {

  }

  override function addCustomerQueryExtensionsForAccountWOThresholdOverride(woThresholdOverrideQuery : Query<WOThresholdOverride>,
                                                                            account : Account,
                                                                            relatedPolicyPeriods : PolicyPeriod[],
                                                                            writeoffReason : WriteoffReason) {

  }

  override function addCustomerQueryExtensionsForPolicyPeriodWOThresholdOverride(woThresholdOverrideQuery : Query<WOThresholdOverride>,
                                                                                 policyPeriod : PolicyPeriod, writeoffReason : WriteoffReason) {

  }

  override function addCustomerQueryExtensionsForInvoiceLeadTimeOverride(invoiceLeadTimeOverrideQuery : Query<InvoiceLeadTimeOverride>,
                                                                         invoiceStream : InvoiceStream,
                                                                         relatedPolicyPeriods : Set<PolicyPeriod>) {

  }

  override function addCustomerQueryExtensionsForAccountDlnqLeadTimeOverride(dlnqLeadTimeOverrideQuery : Query<DlnqLeadTimeOverride>,
                                                                             dqProcess : DelinquencyProcess,
                                                                             relatedPolicyPeriods : PolicyPeriod[]) {

  }

  override function addCustomerQueryExtensionsForPolicyPeriodDlnqLeadTimeOverride(dlnqLeadTimeOverrideQuery : Query<DlnqLeadTimeOverride>,
                                                                                  dqProcess : PolicyDlnqProcess) {

  }

  override function addCustomerQueryExtensionsForPayPlanAvailOverride(payPlanAvailOverrideQuery : Query<PayPlanAvailOverride>,
                                                                      policyPeriod : PolicyPeriod,
                                                                      payPlanAvailOverrideFilterValues : PayPlanAvailOverrideFilterValues,
                                                                      basePlans : PaymentPlan[]) {

  }

  override function addCustomerQueryExtensionForRevFeeDecisionOverride(revFeeDecisionOverrideQuery : Query<RevFeeDecisionOverride>,
                                                                       account : Account,
                                                                       reversalReason : PaymentReversalReason,
                                                                       paymentMethod : PaymentMethod) {

  }
}