package edge.capabilities.billing.plugin

uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses java.lang.IllegalArgumentException
uses java.lang.IllegalStateException
uses edge.capabilities.billing.dto.ScheduleTermDTO
uses edge.capabilities.billing.dto.PaymentInstrumentSummaryDTO
uses edge.di.annotations.ForAllGwNodes
uses edge.PlatformSupport.Bundle
uses edge.util.helper.BillingUtil
uses gw.api.util.CurrencyUtil
uses gw.pl.currency.MonetaryAmount
/**
 * Plugin which treats each payment instrument as a  separate payment group.
 */
class DefaultInvoiceStreamPaymentGroupPlugin implements IPaymentGroupPlugin {

  @ForAllGwNodes
  construct(){}

  override function getPaymentGroups(account : Account) : PaymentGroupInfo[] {

    /**
     * Filter the invoice streams returned. Only return account level streams if account level billing is enabled and
     * only return policy level streams if policy level billing is enabled
     */
    return account.InvoiceStreams.where(\i -> BillingUtil.isUsingAccountLevelBilling(account) ? !i.PolicyLevelStream : i.PolicyLevelStream).map(\stream -> streamToGroup(stream))
  }

  override function getInvoiceStreamDetails(account : Account, invoiceStreamId : String) : PaymentGroupInfo {
    var invoiceStream = account.InvoiceStreams.firstWhere(\stream -> stream.PublicID == invoiceStreamId)
    return streamToGroupWithAllInvoices(invoiceStream)
  }

  override function getStreamById(invoiceStreamId : String) : InvoiceStream {
    return gw.api.database.Query.make(entity.InvoiceStream).compare("PublicID", Equals, invoiceStreamId).select().AtMostOneRow
  }

  override function getGroupInfo(account : Account, groupId : String) : PaymentGroupInfo {
    return streamToGroup(getStreamById(account, groupId))
  }

  override function setAutomaticPaymentInstrument(account : Account, groupId : String, instrument : PaymentInstrumentDTO) {
    if (instrument.PaymentMethod != PaymentMethod.TC_WIRE && instrument.PaymentMethod != PaymentMethod.TC_CREDITCARD) {
      throw new IllegalArgumentException("Illegal payment method " + instrument.PaymentMethod)
    }

    final var stream = getStreamById(account, groupId)

    stream.OverridingPaymentInstrument = new PaymentInstrument() {
      :PaymentMethod = PaymentMethod.TC_ACH,
      :Token = PaymentInstrumentTokenHelper.toToken(instrument),
      :Account = account
    }
  }

  private static function getStreamById(account :Account, id : String) : InvoiceStream {
    final var stream = account.InvoiceStreams.firstWhere(\ stream -> stream.PublicID == id)
    if (stream == null) {
      throw new IllegalArgumentException("Bad stream id " + id)
    }
    return stream
  }

  private static function streamToGroup(stream: InvoiceStream): PaymentGroupInfo {
    final var result = new PaymentGroupInfo()
    result.InternalId = stream.PublicID
    result.DisplayName = stream.DisplayName
    result.Invoices = stream.Invoices.where(\ invoice -> !invoice.Paid)
    result.PaymentInstrumentSummary = getAutopayDescription(stream)
    result.PaymentInstrument = getAutopayPaymentInstrument(stream)

    final var firstInvoice = stream.Invoices.sortBy(\i -> i.DueDate).firstWhere(\i -> !i.Paid)
    if (firstInvoice == null) {
      result.ScheduleTerms = {}
    } else {
      final var term = new ScheduleTermDTO()
      term.Periodicity = stream.Periodicity
      term.StartDate = firstInvoice.DueDate
      result.ScheduleTerms = {term}
    }
    return result
  }

  override function streamToGroupWithAllInvoices(stream: InvoiceStream): PaymentGroupInfo {
    final var result = new PaymentGroupInfo()
    result.InternalId = stream.PublicID
    result.DisplayName = stream.DisplayName
    result.Invoices = stream.Invoices
    result.PaymentInstrumentSummary = getAutopayDescription(stream)
    result.PaymentInstrument = getAutopayPaymentInstrument(stream)
    result.TotalValue = calculateTotalValueOfInvoiceStream(stream)
    result.Balance = calculateTotalAmountDueOnInvoiceStream(stream)
    result.PaidAmount = result.TotalValue - result.Balance
    result.Periodicity = stream.Periodicity.DisplayName

    return result
  }

  private static function calculateTotalValueOfInvoiceStream(stream : InvoiceStream) :MonetaryAmount {
    var totalValue = new MonetaryAmount(0, CurrencyUtil.getDefaultCurrency())
    stream.Invoices.each(\invoice -> {
      totalValue = totalValue + invoice.Amount
    })
    return totalValue
  }

  private static function calculateTotalAmountDueOnInvoiceStream(stream : InvoiceStream) :MonetaryAmount {
    var totalAmountDue = new MonetaryAmount(0, CurrencyUtil.getDefaultCurrency())
    stream.Invoices.each(\invoice -> {
      totalAmountDue += invoice.AmountDue
    })
    return totalAmountDue
  }

  override function getOwningGroupId(invoice: Invoice): String {
    return invoice.InvoiceStream.PublicID
  }

  private static function getAutopayDescription(stream : InvoiceStream) : PaymentInstrumentSummaryDTO {
    if (stream.OverridingPaymentInstrument == null || stream.OverridingPaymentInstrument.Token == null)
      return  null
    var instrument = PaymentInstrumentTokenHelper.parseToken(stream.OverridingPaymentInstrument.Token)
    var res = new PaymentInstrumentSummaryDTO()
    res.BankAccountType = instrument.BankAccountData.BankAccountType
    return res
  }

  private static function getAutopayPaymentInstrument (stream : InvoiceStream) : PaymentInstrumentDTO {
    if (stream.OverridingPaymentInstrument == null || stream.OverridingPaymentInstrument.Token == null)
      return  null

    var instrument = PaymentInstrumentTokenHelper.parseToken(stream.OverridingPaymentInstrument.Token)

    var res = new PaymentInstrumentDTO()

    res.PaymentMethod = stream.PaymentInstrument.PaymentMethod

    res.BankAccountData = instrument.BankAccountData
    res.CreditCardData = instrument.CreditCardData

    return res
  }

}
