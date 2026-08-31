package edge.capabilities.billing

/**
 * Helper for the account management portal. This class is used internally by the Account Management Portal to
 * abstract from the different Billing Center versions. This means that implementation of methods in this class is
 * different for each platform, but API (set of static methods) is exactly the same.
 * <p>This class should not be used for the configuration purposes. Usually there is no need to support several
 * versions of the platform at all. If such need arise, feel free to create your oun class with helper methods.
 * This helper do not contain public (non-portal) API and is subject to incompatible change between portal releases.</p>
 */
final class PlatformHelper {

  /**
   * Gets a list of payment transactions for the account.
   * <p><em>Reason.</em> Different xCenters have different names for the same type. This method allows you to leverage
   * local type inference in Gosu. You can use this method like
   * <code>vap moneyTxn = PlatformHelper.getLatestPayment(account)</code></p>
   */
  public static function getAccountPaymentTransactions(account :Account) : List<DirectBillMoneyReceivedTxn> {
    return account.Transactions.toList().whereTypeIs(DirectBillMoneyReceivedTxn)
  }

  /**
   * Finds and returns a latest payment for the account.
   * <p><em>Reason.</em> See getAccountPaymentTransactions for details</code></p>
   */
  public  static function getLatestPayment(account : Account) : DirectBillMoneyReceivedTxn {
    var payments = getAccountPaymentTransactions(account).where(\elt -> (!elt.Reversed && (elt.ReversedTransaction == null)))
    if(payments != null){
      return payments.orderByDescending(\ d -> d.TransactionDate).first()
    }
    return null
  }

  /**
   * Extract payment name from a payment instrument.
   * <p><em>Reason.</em> Payment method is property on DirectBillMoneyRcvd in BC 3 but property on
   * PaymentInstrument in BC 7 and newer.</p>
   */
  public static function getPaymentMethod(money : DirectBillMoneyRcvd) : PaymentMethod {
    return money.PaymentInstrument.PaymentMethod
  }
}
