package gw.api.web.accounting

uses gw.api.financials.MonetaryAmounts
uses gw.api.util.StringUtil

/**
 * A helper class used in Multicurrency_ChargesLV.pcf
 */
@Export
class Multicurrency_ChargesLVHelper {
  /**
   * Navigates to {@link Multicurrency_ProducerDetail} if the payer of the {@link Charge}
   * is a {@link Producer}. Otherwise, goes to {@link Multicurrency_AccountSummary}
   *
   * @param charge to determine the payer from and redirect the UI
   */
  static function goToPayer(charge : Charge) {
    var payer = charge.DefaultPayer
    if (payer typeis Producer) {
      pcf.Multicurrency_ProducerDetail.push(payer.MainProducerForCurrencyGroup)
      return
    }
    pcf.Multicurrency_AccountSummary.push((payer as Account).MainCurrencyAccount)
  }

  /**
   * Returns the PrimaryCommissionRateOverride of the {@link ChargeView},
   * if it's not null. Otherwise, returns the PrimaryCommissionAmountOverride if it's not null.
   * Or, returns the primary base commission rate of the {@link ChargeView} if it's not null.
   *
   * @param chargeView ChargeView to get the commission rate and amount from
   * @return String the commission rate/amount formatted in percentage points, rounded to 2 decimal places
   */
  static function getCommission(chargeView : ChargeView) : String {
    if (chargeView.PrimaryCommissionRateOverride != null) {
      var leaderRate = 0bd
      if (chargeView.LeaderCommissionRate != null) {
        leaderRate = chargeView.LeaderCommissionRate
      }
      return StringUtil.formatPercentagePoints(chargeView.PrimaryCommissionRateOverride.subtract(leaderRate), 2)
    }
    if (chargeView.PrimaryCommissionAmountOverride != null) {
      return MonetaryAmounts.render(chargeView.PrimaryCommissionAmountOverride)
    }
    if (chargeView.getBaseCommissionRate(PolicyRole.TC_PRIMARY) != null) {
      return StringUtil.formatPercentagePoints(chargeView.getBaseCommissionRate(PolicyRole.TC_PRIMARY), 2)
    }
    return null
  }

  /**
   * Returns the SecondaryCommissionRateOverride of the {@link ChargeView},
   * if it's not null. Otherwise, returns the SecondaryCommissionAmountOverride if it's not null.
   * Or, returns the secondary base commission rate of the {@link ChargeView} if it's not null.
   *
   * @param chargeView ChargeView to get the commission rate and amount from
   * @return String the commission rate/amount formatted in percentage points, rounded to 2 decimal places
   */
  static function getSecondaryCommission(chargeView : ChargeView) : String {
    if (chargeView.SecondaryCommissionRateOverride != null) {
      return StringUtil.formatPercentagePoints(chargeView.SecondaryCommissionRateOverride, 2)
    }
    if (chargeView.SecondaryCommissionAmountOverride != null) {
      return MonetaryAmounts.render(chargeView.SecondaryCommissionAmountOverride)
    }
    if (chargeView.getBaseCommissionRate(PolicyRole.TC_SECONDARY) != null) {
      return StringUtil.formatPercentagePoints(chargeView.getBaseCommissionRate(PolicyRole.TC_SECONDARY), 2)
    }
    return null
  }

  /**
   * Returns the ReferrerCommissionRateOverride of the {@link ChargeView},
   * if it's not null. Otherwise, returns the ReferrerCommissionAmountOverride if it's not null.
   * Or, returns the referrer base commission rate of the {@link ChargeView} if it's not null.
   *
   * @param chargeView ChargeView to get the commission rate and amount from
   * @return String the commission rate/amount formatted in percentage points, rounded to 2 decimal places
   */
  static function getReferrerCommission(chargeView : ChargeView) : String {
    if (chargeView.ReferrerCommissionRateOverride != null) {
      return StringUtil.formatPercentagePoints(chargeView.ReferrerCommissionRateOverride, 2)
    }
    if (chargeView.ReferrerCommissionAmountOverride != null) {
      return MonetaryAmounts.render(chargeView.ReferrerCommissionAmountOverride)
    }
    if (chargeView.getBaseCommissionRate(PolicyRole.TC_REFERRER) != null) {
      return StringUtil.formatPercentagePoints(chargeView.getBaseCommissionRate(PolicyRole.TC_REFERRER), 2)
    }
    return null
  }
}