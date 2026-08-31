package gw.web.account

uses gw.api.database.Query
uses gw.api.locale.DisplayKey
uses gw.web.summary.SummaryHelper
uses gw.web.util.BCIconHelper
uses entity.DelinquencyProcess
uses entity.Contact

/**
 * Encapsulates the value and display logic used to display the information
 * for an {@link Account Account} on a summary display.
 */
@Export
class Multicurrency_AccountSummaryHelper extends SummaryHelper {
  var _account : Account as readonly Account
  var _allAccounts : List<Account>

  public construct(account : Account) {
    super()
    _account = account
    _allAccounts = Arrays.asList(account.AllAssociatedAccounts)
  }

  override final property get HasActiveTarget() : boolean {
    return _allAccounts.hasMatch(\acct -> not acct.Closed)
  }

  override property get InceptionDate() : Date {
    return _allAccounts.map(\acct -> acct.CreateTime).min()
  }

  override property get DelinquencyProcesses() : DelinquencyProcess[] {
    return _account.DelinquencyProcessesForAllCurrencies
  }

  /**
   * Returns a formatted string of the contacts phone number and email for display
   *
   * @param contact to determine the phone number and email from
   * @return formatted string concatenation of the contacts phone number and email
   */
  function getPhoneEmailDisplayValue(contact : Contact) : String {
    var phoneNumber = contact.PrimaryPhoneValue != null ? contact.PrimaryPhoneValue : "-"
    var email = contact.EmailAddress1 != null ? contact.EmailAddress1 : "-"
    return DisplayKey.get('Web.AccountSummary.Overview.PhoneEmailDisplay', phoneNumber, email)
  }

  override property get RecentDelinquenciesTooltip() : String {
    if (_allAccounts.hasMatch(\acct -> acct.hasActiveDelinquencyProcess()))
      return DisplayKey.get('Web.AccountInfoBar.Delinquent')

    var recent = RecentDelinquenciesCount
    if (recent == 0) {
      return DisplayKey.get('Web.AccountSummary.Overview.NoRecentDelinquency')
    } else if (recent == 1) {
      return DisplayKey.get('Web.AccountSummary.Overview.RecentDelinquency')
    }

    return DisplayKey.get('Web.AccountSummary.Overview.RecentDelinquencies')
  }

  override function makeDelinquenciesQuery() : Query<DelinquencyProcess> {
    final var delinquenciesQuery = Query.make(DelinquencyProcess)
    delinquenciesQuery.compareIn(DelinquencyProcess#Account, _allAccounts.toTypedArray())
    return delinquenciesQuery
  }

  override function makeRecentDelinquenciesQuery() : Query<DelinquencyProcess> {
    return makeDelinquenciesQuery()
  }

  /**
   * Returns the icon for the service tier
   *
   * @return String of the icon for the service tier
   */
  property get ServiceTierIcon() : String {
    return BCIconHelper.getIcon(_account.ServiceTier)
  }

  /**
   * Determines the icon to use for the account's service tier
   *
   * @return icon of the account's service tier
   */
  property get ServiceTierTooltip() : String {
    switch (_account.ServiceTier) {
      case CustomerServiceTier.TC_GOLD:
        return DisplayKey.get('Web.AccountSummary.Overview.ServiceTierIcon.Gold')
      case CustomerServiceTier.TC_PLATINUM:
        return DisplayKey.get('Web.AccountSummary.Overview.ServiceTierIcon.Platinum')
      case CustomerServiceTier.TC_SILVER:
        return DisplayKey.get('Web.AccountSummary.Overview.ServiceTierIcon.Silver')
      default:
        return ""
    }
  }

  /**
   * Gets all the main policy periods related to this account
   *
   * @return main PolicyPeriods related associated with this account
   */
  property get ActivePolicyPeriods() : PolicyPeriod[] {
    return _allAccounts
        .flatMap(\elt -> elt.ActivePolicyPeriods.toList())
        .where(\pp -> pp.MainPolicyPeriodInCurrencyGroup)
        .toTypedArray()
  }

  /**
   * Determines if the total unapplied should be displayed
   *
   * @return true if more than 1 unapplied account exist
   */
  property get ShowTotalUnapplied() : boolean {
    return _allAccounts.map(\account -> account.UnappliedFunds.length).sum() > 1
  }

  /**
   * Determines if the pre due unsettled amount is positive
   *
   * @return true if the pre due unsettled amount is positive
   */
  property get PredueUnsettledAmountIsPositive() : boolean {
    return _allAccounts.map(\account -> account.getPreDueUnsettledAmount().IsPositive).contains(true)
  }

  /**
   * Determines if the account has held charges
   *
   * @return true if the account has held charges
   */
  property get HasHeldCharges() : boolean {
    return _allAccounts.map(\account -> account.hasHeldCharges()).contains(true);
  }

  /**
   * Determines if the pre due alert bar should be visible.
   * This should only be visible if the amount is positive, there are no active delinquencies and there is no risk of late payment
   *
   * @return True if the pre due alert bar should be visible
   */
  property get PreDueAlertBarVisible() : boolean {
    return PredueUnsettledAmountIsPositive
        and not _account.hasActiveDelinquenciesOutOfGracePeriodForAllCurrencies()
        and _account.getPaymentDueDateToAvoidDelinquencyOnForAllCurrencies(Date.Today) == Date.Today
  }
}