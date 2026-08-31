package edge.util.helper

class BillingUtil {
  /**
   * Is the given account using account level billing
   */
  public static function isUsingAccountLevelBilling(account: Account): Boolean {
    return account.BillingLevel == BillingLevel.TC_ACCOUNT
  }

}
