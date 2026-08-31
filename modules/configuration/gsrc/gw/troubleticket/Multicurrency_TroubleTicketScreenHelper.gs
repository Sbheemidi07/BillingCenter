package gw.troubleticket

uses gw.api.database.Query
uses gw.api.locale.DisplayKey
uses gw.pl.persistence.core.Bean
uses pcf.Multicurrency_AccountDetailTroubleTickets
uses pcf.Multicurrency_AccountSummaryPopup
uses pcf.Multicurrency_PolicyDetailTroubleTickets
uses pcf.Multicurrency_PolicySummary
uses pcf.Multicurrency_ProducerDetailPopup
uses pcf.Multicurrency_ProducerDetailTroubleTickets

/**
 * A helper class used in Multicurrency_TroubleTicketRelatedEntitiesDV.pcf
 * and Multicurrency_CreateTroubleTicketWizard.pcf
 */
@Export
class Multicurrency_TroubleTicketScreenHelper {
  /**
   * Given a bean, navigate to the corresponding Popup or summary screen
   * based on the type of the bean. If it's not {@link Account},
   * {@link PolicyPeriod}, {@link Policy}, or {@link Producer}, then throws an exception
   *
   * @param bean Object to determine where to navigate from
   */
  public static function multicurrency_goToDetailPageForRelatedEntity(bean : Bean) {
    if (bean typeis Account) {
      Multicurrency_AccountSummaryPopup.push(bean.MainCurrencyAccount)
      return
    }
    if (bean typeis PolicyPeriod) {
      Multicurrency_PolicySummary.push(bean.MainPolicyPeriodForCurrencyGroup)
      return
    }
    if (bean typeis Policy) {
      Multicurrency_PolicySummary.push(bean.LatestPolicyPeriod.MainPolicyPeriodForCurrencyGroup)
      return
    }
    if (bean typeis Producer) {
      Multicurrency_ProducerDetailPopup.push(bean as Producer)
      return
    }
    throw DisplayKey.get("Web.TroubleTicketRelatedEntitiesDV.ErrorUnexpectedEntityType")
  }

  /**
   * Navigates to the corresponding detail page based on the type of
   * the given {@link KeyableBean} If it's not {@link Account},
   * {@link PolicyPeriod}, or {@link Producer}, then throws an exception
   *
   * @param item KeyableBean to determine where to navigate from after cancel
   */
  public static function multicurrency_navigateAfterCancel(item : KeyableBean) {
    if (item typeis Account) {
      item = Query.make(Account).compare("PublicID", Equals, item.PublicID).select().FirstResult
      Multicurrency_AccountDetailTroubleTickets.go(item)
      return
    }
    if (item typeis PolicyPeriod) {
      item = Query.make(PolicyPeriod).compare("PublicID", Equals, item.PublicID).select().FirstResult
      Multicurrency_PolicyDetailTroubleTickets.go(item, true, true)
      return
    }
    if (item typeis Producer) {
      item = Query.make(Producer).compare("PublicID", Equals, item.PublicID).select().FirstResult
      Multicurrency_ProducerDetailTroubleTickets.go(item)
      return
    }
    throw DisplayKey.get("Web.TroubleTicketRelatedEntitiesDV.ErrorUnexpectedEntityType")
  }
}