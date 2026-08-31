package edge.capabilities.billing.demo

uses java.lang.IllegalArgumentException

uses edge.PlatformSupport.Logger
uses edge.capabilities.helpers.AccountUtil
uses edge.doc.ApidocAvailableSince
uses edge.doc.ApidocMethodDescription
uses edge.exception.IllegalStateException
uses java.util.ArrayList

uses edge.security.authorization.exception.AuthorizationException
uses gw.api.web.payment.DirectBillPaymentFactory
uses edge.jsonrpc.annotation.JsonRpcMethod
uses edge.di.annotations.InjectableNode
uses edge.jsonrpc.AbstractRpcHandler
uses edge.security.EffectiveUserProvider
uses edge.PlatformSupport.Bundle

/**
 * Demonstrational processor for instant payments. This processor marks
 * a payment as "performed" in BC. This can be used as a base to implement
 * callaback for the payment system plugin (which is executed after
 * payment is complete).
 * <em>You should not call this plugin directly from frontend. You should
 * not register this plugin to be available for the  portal. It should be
 * accessible from the Payment Processing System only.
 */
class DemoInstantPaymentProcessor extends AbstractRpcHandler {

  private static final var LOGGER = new Logger(DemoInstantPaymentProcessor.Type.QName)

  private var _userProvider:EffectiveUserProvider as readonly UserProvider

  @InjectableNode
  construct(aUserProvider:EffectiveUserProvider) {
    _userProvider = aUserProvider
  }
  
  @JsonRpcMethod
  @ApidocMethodDescription("Make Direct Bill Payment. Since 9.0 supports multi account users")
  @ApidocAvailableSince("5.0")
  public function makeDirectBillPayment(paymentDTO : DirectBillPaymentDTO){
    if(paymentDTO == null){
      throw new IllegalArgumentException("Null payment infomation passed")
    }
    
    final var requestedInvoices = paymentDTO.InvoiceIds.toSet()
    if (requestedInvoices.size != paymentDTO.InvoiceIds.length) {
      throw new IllegalArgumentException("Duplicate invoices are present int the input")
    }

    final var invoicesToPay = gw.api.database.Query.make(entity.Invoice).compareIn("PublicID", paymentDTO.InvoiceIds).select().toTypedArray()
    final var associatedAccounts = invoicesToPay.map(\invoice -> getAccountForInvoiceStream(invoice.InvoiceStream)).toSet();

    if (associatedAccounts.size() > 1) {
      LOGGER.logError("Cannot process invoices for multiple accounts")
      throw new AuthorizationException(){:Message = "User is not authorized to peform this operation"}
    }

    final var account = associatedAccounts.first()
    AccountUtil.verifyAccountForEffectiveUser(_userProvider.EffectiveUser, account)
    
    if (invoicesToPay.length != requestedInvoices.length) {
      throw new IllegalStateException(){:Message = "Not all invoices are payable"}
    }
    
    Bundle.transaction(\bundle -> {
      final var bundledAccound = bundle.add(account)

      final var bundledInvoices = invoicesToPay.map(\invoice -> bundle.add(invoice))
      final var allItems = new ArrayList<InvoiceItem>()
      bundledInvoices.each(\invoice -> allItems.addAll(invoice.InvoiceItems.toList()))

      DemoPlatformSupport.checkOverpay(paymentDTO.AmountPaid, allItems)

      final var directBillMoneyReceived = DemoPlatformSupport.createInvoicePayment(bundledAccound, paymentDTO.AmountPaid, paymentDTO.PaymentInstrument)
      final var payment = DirectBillPaymentFactory.createDirectBillPaymentForInvoiceItems(directBillMoneyReceived, allItems)
      DemoPlatformSupport.distributeFunds(payment, paymentDTO.AmountPaid, bundledInvoices)
      payment.execute()
    })
  }

  private function getAccountForInvoiceStream(invoiceStream : InvoiceStream) : Account {
    return invoiceStream.InvoicePayer.Account ? invoiceStream.InvoicePayer as Account : null
  }
}
