package gw.web.policy.billingapiwizard

uses gw.api.domain.invoice.InvoicePayer
uses gw.api.domain.invoice.InvoiceStreams
uses gw.api.locale.DisplayKey
uses gw.pl.currency.MonetaryAmount
uses gw.pl.currency.MonetaryAmounts

/**
 * A utility class for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
class ChargeInitializerBillingAPIWizardHelper {

  var _chargePattern : ChargePattern as ChargePattern
  var _group : String as ChargeGroup
  var _settlementCurrency : Currency
  var _originalCurrency : Currency as OriginalCurrency
  var _settlementAmount : MonetaryAmount as Amount
  var _originalAmount : MonetaryAmount as OrigAmount
  var _payer : Account as OverridingPayerAccount
  var _stream : InvoiceStream as OverridingInvoiceStream
  var _breakdown : ArrayList<ChargeBreakdownItem> as BreakdownItems = new ArrayList<ChargeBreakdownItem>()

  var _policyHelper : BillingInstructionBillingAPIWizardHelper

  construct(policyHelper : BillingInstructionBillingAPIWizardHelper) {
    _policyHelper = policyHelper
    _settlementCurrency = policyHelper.Currency
  }

  property get Currency() : Currency {
    return _settlementCurrency
  }

  property set Currency(currency : Currency) {
    _settlementCurrency = currency
    _breakdown.each(\bdi -> {
      bdi.Currency = currency
      if (bdi.Amount != null) bdi.Amount = new MonetaryAmount(bdi.Amount, currency)
    })
  }

  property get PayerAccount() : Account {
    if (DefaultPayer != null) {
      return DefaultPayer typeis Account ? DefaultPayer : null
    } else {
      var policyPayer = _policyHelper.DefaultPayer
      return policyPayer typeis Account ? policyPayer : null
    }
  }

  property get DefaultPayer() : InvoicePayer {
    if (_payer != null) {
      return _payer
    }
    return _policyHelper.DefaultPayer
  }

  /**
   * Convert the given amount to the provided currency
   */
  function convertAmountToCurrency(currency: Currency): MonetaryAmount {
    try {
      return this.Amount.convert(currency)
      //TODO: This is a somewhat temporary workaround. We may want to modify the pebbles framework to catch
      // a new type of exception, ExchangeRateConversionException, and render the actual error message
    } catch (ex: Exception) {
      throw new NumberFormatException(ex.Message)
    }
  }

  function chargeAmountValidation() : String {
    if (Amount.IsZero) {
      return DisplayKey.get("Web.Charge.ChargeAmountCannotBeZero")
    }
    return null
  }

  property get EligibleInvoiceStreams() : List<InvoiceStream> {
    return InvoiceStreams.getCompatibleInvoiceStreams(_payer, _policyHelper.PolicyPaymentPlan)
        .sortBy(\invoiceStream -> invoiceStream.DisplayName)
  }

  function overridingInvoiceStreamValidation() : String {
    if (_stream == null) {
      return null
    }

    if (!EligibleInvoiceStreams.contains(_stream)) {
      return DisplayKey.get("Web.NewPolicyChargesLV.OverridingStreamValidation")
    }

    return null
  }

  function getTotalBreakdownAmount() : MonetaryAmount {
    if(_breakdown == null or _breakdown.isEmpty()){
      return 0bd.ofCurrency(this.Currency)
    }
    return MonetaryAmounts.convertAndSum(_breakdown.map(\elt -> {
      if (elt.Amount == null) {
        return 0bd.ofCurrency(this.Currency)
      }
      return elt.Amount
    }).toTypedArray(), this.Currency, null, null, null)
  }

  function addBreakdownItem() : ChargeBreakdownItem {
    var item = new ChargeBreakdownItem(_settlementCurrency)
    _breakdown.add(item)
    return item
  }

  function removeBreakdownItem(item : ChargeBreakdownItem) {
    item.Categories.forEach(\category -> category.remove())
    _breakdown.remove(item)
  }

  public function setChargeAmountCurrencyCorrespondingToSelection(){
    this.Amount = new MonetaryAmount(this.Amount.Amount, this.Currency)
  }

  property get CommissionableAmountErrorIfAny() : String {
    return commissionableAmountValidation(this.calculateCommissionableBreakdownAmount());
  }

  private function commissionableAmountValidation(commissionableAmount : MonetaryAmount) : String {
    var settlmentAsMoney = new MonetaryAmount(_settlementAmount.Amount ?: 0bd, _settlementCurrency)
    return (commissionableAmount.IsPositive and settlmentAsMoney.IsNegative
        or commissionableAmount.IsNegative and settlmentAsMoney.IsPositive) ?
        DisplayKey.get("Java.Error.ChargeInitializer.CommissionableAmountWrongSign", commissionableAmount, _settlementAmount) : null
  }

  private function calculateCommissionableBreakdownAmount() : MonetaryAmount {
    if(_breakdown == null or _breakdown.isEmpty()){
      return 0bd.ofCurrency(this.Currency)
    }
    return MonetaryAmounts.convertAndSum(_breakdown.where(\item -> item.isCommissionable())
        .map(\item -> {
          if (item.Amount == null) {
            return 0bd.ofCurrency(this.Currency)
          }
          return item.Amount
        }).toTypedArray(), this.Currency, null, null, null)

  }

  private function isBreakdownAmountIncorrect() : boolean {
    return !_breakdown.Empty
        && _settlementAmount != getTotalBreakdownAmount()
  }

}