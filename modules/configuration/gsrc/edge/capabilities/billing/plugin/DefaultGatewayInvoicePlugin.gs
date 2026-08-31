package edge.capabilities.billing.plugin

uses edge.capabilities.authorization.IEdgeAuthorizationPlugin
uses edge.di.annotations.ForAllGwNodes
uses edge.security.authorization.exception.AuthorizationException
uses edge.PlatformSupport.Logger
uses edge.PlatformSupport.Reflection
uses edge.PlatformSupport.Bundle

uses java.util.Set

/**
 * Default implementation for the gateway invoice plugin.
 */
class DefaultGatewayInvoicePlugin implements IGatewayInvoicePlugin {
  final private static  var LOGGER = new Logger(Reflection.getRelativeName(DefaultGatewayInvoicePlugin))
  private var _edgeAuthorizationPlugin : IEdgeAuthorizationPlugin
  private var _aPaymentGroupPlugin : IPaymentGroupPlugin

  @ForAllGwNodes
  construct(anEdgeAuthorizationPlugin: IEdgeAuthorizationPlugin, aPaymentGroupPlugin: IPaymentGroupPlugin) {
    _edgeAuthorizationPlugin = anEdgeAuthorizationPlugin
    _aPaymentGroupPlugin = aPaymentGroupPlugin
  }

  override function getAccountInvoices(account: Account): List<AccountInvoice> {
    return Bundle.resolveInTransaction(\bundle -> {
      final var bundledAccount = bundle.add(account)
      return getInvoices(account.Invoices.toList())
    })
  }

  override function canUserPayAnyInvoicesOnPaymentLine(paymentLine: PaymentGroupInfo): boolean {
    var policies = paymentLine.Invoices*.Policies
    return (policies != null && policies.HasElements) ? isAuthorizedOnOneOrMorePolicies(policies.toSet()) : false
  }

  override function getPaymentGroups(account: Account): PaymentGroupInfo[] {
    return Bundle.resolveInTransaction(\bundle -> {
      final var bundledAccount = bundle.add(account)

      return _aPaymentGroupPlugin.getPaymentGroups(bundledAccount)
          .where(\paymentLine -> this.canUserPayAnyInvoicesOnPaymentLine(paymentLine))
    })
  }

  /**
   * return list of invoices validating that the user can access at least one policy on a invoice
   */
  private function getInvoices(invoices: List<AccountInvoice>): List<AccountInvoice> {
    var policyNumbers = invoices*.Policies*.PolicyNumber.toSet()
    var eligiblePolicies = _edgeAuthorizationPlugin.getAuthorizationsForPolicies(policyNumbers.toTypedArray()).where(\authDTO -> authDTO.IsAuthorized)*.EntityID

    if (!eligiblePolicies.HasElements){
      throw new AuthorizationException(){: Message = "User is not allowed to access any invoice on the account"}
    }

    return invoices.where(\anInvoice -> anInvoice.Policies.hasMatch(\aPeriod -> eligiblePolicies.contains(aPeriod.PolicyNumber)))
  }

  protected function isAuthorizedOnOneOrMorePolicies(policies: Set<PolicyPeriod>): boolean {
    var policyNumbers = policies*.PolicyNumber
    return _edgeAuthorizationPlugin.getAuthorizationsForPolicies(policyNumbers).hasMatch(\authDTO -> authDTO.IsAuthorized)
  }
}
