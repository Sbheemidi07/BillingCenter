package gw.accounting

uses gw.api.locale.DisplayKey
uses gw.transaction.UserTransactionType

/**
 * Multicurrency helper class extending the {@link NewGeneralSingleChargeHelper} for {@link pcf}
 */
@Export
class Multicurrency_NewGeneralSingleChargeHelper extends NewGeneralSingleChargeHelper {
  construct(account : Account, transactionType : UserTransactionType) {
    super(account, transactionType);
  }

  construct(transactionType : UserTransactionType) {
    super(transactionType);
  }

  /**
   * Returns a formatted string describing the tAccount owner of this charge
   * @return string concatenation of tAccount owner type and tAccount owner name
   */
  override function getDisplayName() : String {
    if (_tAccountOwner == null) {
      return null
    }
    var name : String = null
    if (_tAccountOwner typeis Account) {
      name = _tAccountOwner.MainCurrencyAccount.getDisplayName()
    } else if (_tAccountOwner typeis PolicyPeriod) {
      name = _tAccountOwner.MainPolicyPeriodForCurrencyGroup.getDisplayName()
    } else {
      name = ""
    }
    return DisplayKey.get("Java.TAccountOwner.TAccountOwnerTypeAndDisplayName", _tAccountOwner.getIntrinsicType().getDisplayName(), name)
  }

}