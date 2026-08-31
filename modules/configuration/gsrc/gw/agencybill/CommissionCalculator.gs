package gw.agencybill

uses gw.api.locale.DisplayKey
uses com.google.common.base.Preconditions
uses gw.api.financials.MonetaryAmounts
uses gw.api.system.BCConfigParameters
uses gw.api.util.DisplayableException
uses gw.api.util.Ratio
uses gw.pl.currency.MonetaryAmount

uses java.math.BigDecimal
uses java.math.RoundingMode

@Export
class CommissionCalculator {

  static function convertNetToApplyToGrossAndCommissionToApply( netToApply : MonetaryAmount, agencyDistItem : BaseDistItem ) {
    Preconditions.checkArgument(agencyDistItem.CommissionModifiable,
        DisplayKey.get("Java.Error.BaseDistItem.CannotModifyCommission", agencyDistItem))
    // First, check to make sure the NetToApply is in scale
    if (netToApply != null) {
      var roundedNetToApply = roundMoney(netToApply)
      if (netToApply.movePointRight(2) != roundedNetToApply.movePointRight(2)) {
       throw new DisplayableException(
           DisplayKey.get("Java.Error.AgencyCycleDistChargeOwnerView.InvalidNetAmountToApply", netToApply))
      }
    }

    final var immutableNetToApply = MonetaryAmounts.zeroIfNull(netToApply, agencyDistItem.Currency)

    var grossToApply = calculateGrossToApplyFromNet(immutableNetToApply, agencyDistItem)
    var commissionToApply = calculateCommissionToApplyFromNet(immutableNetToApply, grossToApply, agencyDistItem)
       
    agencyDistItem.GrossAmountToApply = grossToApply
    agencyDistItem.CommissionAmountToApply = commissionToApply
  }

  static function convertPercentToApplyToGrossAndCommissionToApply( percentToApply : BigDecimal, agencyDistItem : BaseDistItem) {
    Preconditions.checkArgument(agencyDistItem.CommissionModifiable,
        DisplayKey.get("Java.Error.BaseDistItem.CannotModifyCommission", agencyDistItem))
    var commissionableGross = getUnroundedCommissionablePortionOf(agencyDistItem, agencyDistItem.GrossAmountToApply)
    agencyDistItem.CommissionAmountToApply = commissionableGross.multiply(percentToApply).divide(100)
        .toMonetaryAmount(agencyDistItem.Currency)
  }

  static function convertGrossToApplyToGrossAndCommissionToApply(agencyDistItem : BaseDistItem) {
    var commissionableGross = getUnroundedCommissionablePortionOf(agencyDistItem, agencyDistItem.GrossAmountToApply)
    if (agencyDistItem.CommissionModifiable) {
      var percentOwed = getCommissionPercent(agencyDistItem)
      agencyDistItem.CommissionAmountToApply = commissionableGross.multiply(percentOwed).divide(100)
          .toMonetaryAmount(agencyDistItem.Currency)
    }
  }
  
  static function getCommissionPercentToApply( agencyDistItem : BaseDistItem ) : BigDecimal {
    var commission = agencyDistItem.CommissionAmountToApply 
    var commissionableGross = getCommissionablePortionOf(agencyDistItem, agencyDistItem.GrossAmountToApply)
    return commission.percentageOfAsBigDecimal(commissionableGross)
  }

  static function getCommissionPercent( agencyDistItem : BaseDistItem ) : BigDecimal {
    var commission = getCommissionAmount(agencyDistItem)
    var commissionableGross = getCommissionablePortionOf(agencyDistItem, agencyDistItem.InvoiceItem.Amount)
    return commission.percentageOfAsBigDecimal(commissionableGross)
  }

  static function getCommissionablePortionOf(agencyDistItem : BaseDistItem, amount : MonetaryAmount) : MonetaryAmount {
    return getUnroundedCommissionablePortionOf(agencyDistItem, amount)
        .toMonetaryAmount(amount.Currency)
  }

  private static function getUnroundedCommissionablePortionOf(agencyDistItem : BaseDistItem, amount : MonetaryAmount) : Ratio {
    return agencyDistItem.InvoiceItem.commissionablePortionOf(amount)
  }

  private static function getCommissionAmount(agencyDistItem : BaseDistItem) : MonetaryAmount {
    return agencyDistItem.ItemCommissionToTarget?.CommissionAmount ?: 0bd.ofCurrency(agencyDistItem.Currency)
  }

  private static function getCommissionPercentAsPercentOfFullAmount( agencyDistItem : BaseDistItem ) : BigDecimal {
    var commission = getCommissionAmount(agencyDistItem)
    var gross = agencyDistItem.InvoiceItem.Amount
    return commission.percentageOfAsBigDecimal(gross)
  }

  private static function calculateGrossToApplyFromNet(
              netToApply : MonetaryAmount, agencyDistItem : BaseDistItem) : MonetaryAmount {
    var gross = agencyDistItem.InvoiceItem.Amount
    if (gross.IsZero) {
      return gross
    } else if (netToApply == agencyDistItem.NetAmountOwed) {
      return agencyDistItem.GrossAmountOwed
    } else {
      return Ratio.valueOf(netToApply.Amount, 100 - getCommissionPercentAsPercentOfFullAmount(agencyDistItem))
          .multiply(100)
          .toMonetaryAmount(gross.Currency)
    }
  }
  
  private static function calculateCommissionToApplyFromNet(
        netToApply : MonetaryAmount, grossToApply : MonetaryAmount, agencyDistItem : BaseDistItem) : MonetaryAmount {
    var commission = agencyDistItem.InvoiceItem.PrimaryCommissionAmount
     if (commission.IsZero) {
      return commission
    } else if (netToApply == agencyDistItem.NetAmountOwed) {
      return agencyDistItem.CommissionAmountOwed
    } else {
      return grossToApply - netToApply
    }
  }
  
  private static function roundMoney(value : MonetaryAmount) : MonetaryAmount {
    return MonetaryAmounts.scaleToCurrency(value, BCConfigParameters.DefaultRoundingMode)
  }
}
