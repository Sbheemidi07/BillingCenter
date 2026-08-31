package edge.capabilities.billing.demo

uses java.lang.IllegalArgumentException

uses edge.capabilities.authorization.IEdgeAuthorizationPlugin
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
uses edge.capabilities.billing.plugin.IGatewayInvoicePlugin
uses edge.PlatformSupport.Bundle

class GatewayDemoInstantPaymentProcessor extends AbstractRpcHandler {

  private var _gatewayInvoicePlugin: IGatewayInvoicePlugin
  private var _edgeAuthorizationPlugin : IEdgeAuthorizationPlugin

  @InjectableNode
  construct(anGatewayInvoicePlugin: IGatewayInvoicePlugin,
            anEdgeAuthorizatinPlugin: IEdgeAuthorizationPlugin) {
    _gatewayInvoicePlugin = anGatewayInvoicePlugin
    this._edgeAuthorizationPlugin = anEdgeAuthorizatinPlugin
  }

  @JsonRpcMethod
  @ApidocMethodDescription("Make direct bill payment.")
  @ApidocAvailableSince("5.0")
  public function makeDirectBillPayment(accountNumber : String, paymentDTO : DirectBillPaymentDTO){
    if(paymentDTO == null){
      throw new IllegalArgumentException("Null payment infomation passed")
    }
    if (!_edgeAuthorizationPlugin.isAuthorizedForAccountNumber(accountNumber)) {
      throw new AuthorizationException(){:Message = "User is not authorized to access account"}
    }

    final var requestedInvoices = paymentDTO.InvoiceIds.toSet()
    if (requestedInvoices.size != paymentDTO.InvoiceIds.length) {
      throw new IllegalArgumentException("Duplicate invoices are present int the input")
    }

    final var account = AccountUtil.getAccountByAccountNumber(accountNumber)
    final var eligibleInvoicesForProducerCodes = _gatewayInvoicePlugin.getAccountInvoices(account)
    final var invoicesToPay = account.Invoices.where(\ invoice -> requestedInvoices.contains(invoice.PublicID)).intersect(eligibleInvoicesForProducerCodes.toTypedArray())

    if (invoicesToPay.size != requestedInvoices.size) {
      throw new IllegalStateException(){:Message = "Not all invoices are payable"}
    }

    Bundle.transaction(\ bundle -> {
      final var bundledAccound = bundle.add(account)

      final var bundledInvoices = invoicesToPay.map(\ invoice -> bundle.add(invoice))
      final var allItems = new ArrayList<InvoiceItem>()
      bundledInvoices.each(\ invoice -> allItems.addAll(invoice.InvoiceItems.toList()))

      DemoPlatformSupport.checkOverpay(paymentDTO.AmountPaid, allItems)

      final var directBillMoneyReceived = DemoPlatformSupport.createInvoicePayment(bundledAccound, paymentDTO.AmountPaid, paymentDTO.PaymentInstrument)
      final var payment = DirectBillPaymentFactory.createDirectBillPaymentForInvoiceItems(directBillMoneyReceived, allItems)
      DemoPlatformSupport.distributeFunds(payment, paymentDTO.AmountPaid, bundledInvoices.toTypedArray())
      payment.execute()
    })
  }

}
