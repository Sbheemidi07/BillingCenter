package edge.capabilities.billing.plugin

uses edge.di.annotations.ForAllGwNodes


/**
 * Sample integration with BC 8 for the Account Management Portal.
 */
class BillingCenter8PlatformPlugin implements IBillingCenterPlatformPlugin {

  @ForAllGwNodes
  construct() {

  }

  override function getInvoicePaidStatus(invoice: Invoice): InvoicePaidStatus {
    return invoice.Paid ? typekey.InvoicePaidStatus.TC_FULLYPAID : typekey.InvoicePaidStatus.TC_UNPAID
  }
}
