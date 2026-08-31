package libraries

uses gw.api.util.Percentage
uses gw.pl.currency.MonetaryAmount

uses java.lang.IllegalArgumentException
uses java.math.BigDecimal
uses java.math.RoundingMode

@Export
enhancement InvoiceItemTransactionExt : entity.ChargeInvoicingTxn {

  function getCommissionAmount() : MonetaryAmount {
    var zero = 0bd.ofCurrency(this.Currency)
   
    if (this typeis ChargeBilled or this typeis ChargeDue) {
      return this.InvoiceItem.PrimaryCommissionAmount ?: zero
    } else if (this typeis ChargeWrittenOff) {
      return zero
    } else if (this typeis ChargePaidFromUnapplied) {
      return this.InvoiceItem.PrimaryCommissionAmount?.negate() ?: zero
    } else {
      throw new IllegalArgumentException("Unsupported transaction type: " + this.Subtype)
    }
  }

  function getGrossAmount() : MonetaryAmount {
    if (this typeis ChargeBilled or this typeis ChargeDue) {
      return this.Amount
    } else if (this typeis ChargePaidFromUnapplied or this typeis ChargeWrittenOff) {
      return this.Amount.negate()
    } else {
      throw new IllegalArgumentException("Unsupported transaction type: " + this.Subtype)
    }
  }

  function getNetAmount() : MonetaryAmount {
    return this.getGrossAmount().subtract(this.getCommissionAmount())
  }

  function getCommissionBasis() : MonetaryAmount {
    var commissionableAmount = this.InvoiceItem.commissionablePortionOf(this.Amount).toMonetaryAmount(this.Currency)
    if (this typeis ChargeBilled or this typeis ChargeDue) {
      return commissionableAmount
    } else if (this typeis ChargePaidFromUnapplied or this typeis ChargeWrittenOff) {
      return commissionableAmount.negate()
    } else {
      throw new IllegalArgumentException("Unsupported transaction type: " + this.Subtype)
    }
  }

  function getCommissionPercentage() : Percentage {
    if (this.getGrossAmount().IsZero) {
      return Percentage.ZERO_PERCENT
    }
    return this.getCommissionAmount().percentageOf(this.getCommissionBasis())
  }
  
  function getCommissionPercentageAsBigDecimal() : BigDecimal {
    if (this.getGrossAmount().IsZero) {
      return BigDecimal.ZERO
    }
    return this.getCommissionAmount().percentageOfAsBigDecimal(this.getCommissionBasis())
  }
  
  function getAverageCommissionRate() : BigDecimal {
    var grossUnsettled = this.InvoiceItem.GrossUnsettledAmount
    if (grossUnsettled.IsZero) {
      return BigDecimal.ZERO
    }
    var commissionableUnsettled = this.InvoiceItem.commissionablePortionOf(grossUnsettled)
    return this.getCommissionAmount().divide(commissionableUnsettled, RoundingMode.DOWN)
        .movePointRight(2)
        .setScale(2, RoundingMode.DOWN)
  }

  function isReversible() : Boolean {
    if (this typeis ChargeBilled) {
      return false
    }
    return this.canReverse()
  }

  function isEditable() : Boolean {
    return this typeis ChargePaidFromProducer and (not this.Reversed) and (not this.Reversal)
  }

  function getPaymentComments() : String {
    if (this typeis ChargePaidFromProducer) {
      return this.AgencyPaymentItem.PaymentComments
    }
    return ""
  }

  /**
   * If the transaction is a ChargePaidFromProducer, then we can't reverse it directly, we have to reverse the AgencyPaymentItem.
   */
  function doReverse() {
    if (this typeis ChargePaidFromProducer) {
      var agencyPaymentItem = this.AgencyPaymentItem
      agencyPaymentItem.reverse()
    } else {
      this.reverse()
    }
  }
}
