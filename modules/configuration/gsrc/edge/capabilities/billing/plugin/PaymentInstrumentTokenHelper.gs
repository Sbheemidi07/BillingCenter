package edge.capabilities.billing.plugin

uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses edge.capabilities.billing.dto.AccountBankDetailsDTO
uses edge.capabilities.billing.dto.AccountCreditCardDTO
uses java.io.IOException
uses java.util.Date
uses java.io.EOFException
uses java.lang.IllegalArgumentException

/**
 * Utility class for the demo plugins. This class handles encoding and decoding of payment information
 * directly in the token. Regular implementations should use tokens obtained from an external payment
 * system.
 */
final class PaymentInstrumentTokenHelper {
  private static final var MAGIC = "SIDOPOC_TOKEN";

  public static function toToken(dto : PaymentInstrumentDTO) : String {
    final var tokenWriter = new DemoTokenWriter()
      .putString(MAGIC)
      .putInt(2)

    switch (dto.PaymentMethod) {
      case PaymentMethod.TC_CREDITCARD:
        tokenWriter
          .putInt(1)
          .putString(dto.CreditCardData.CreditCardNumber)
          .putString(dto.CreditCardData.CreditCardIssuer.Code)
          .putLong(dto.CreditCardData.CreditCardExpDate.Time)
        break
      case PaymentMethod.TC_WIRE:
        tokenWriter
          .putInt(2)
          .putString(dto.BankAccountData.BankABANumber)
          .putString(dto.BankAccountData.BankAccountNumber)
          .putString(dto.BankAccountData.BankAccountType.Code)
          .putString(dto.BankAccountData.BankName)
        break
      default:
        throw new IllegalArgumentException("Bad payment method " + dto.PaymentMethod)
    }

    return tokenWriter.getString()
  }

  /**
   * Parses a token into the DTO.
   */
  public static function parseToken(token : String) : PaymentInstrumentDTO {
    final var result = new PaymentInstrumentDTO()
    final var tokenizer = DemoTokenTokenizer.tokenize(token)

    try {
      try {
        if (!MAGIC.equals(tokenizer.nextToken())) {
          return null
        }
      } catch (e : EOFException) {
        e.printStackTrace()
        /* Someone may use format similar to our tokens. */
        return null
      }

      final var version = tokenizer.nextInt()
      switch(version) {
        case 1:
          result.PaymentMethod = PaymentMethod.TC_WIRE
          result.BankAccountData = new AccountBankDetailsDTO()
          result.BankAccountData.BankABANumber = tokenizer.nextString()
          result.BankAccountData.BankAccountNumber = tokenizer.nextString()
          result.BankAccountData.BankAccountType = BankAccountType.get(tokenizer.nextString())
          result.BankAccountData.BankName = tokenizer.nextString()
          if (tokenizer.nextToken() != null) {
            throw new IOException("Bad token format: Trailing data")
          }
          return result
        case 2:
          final var methodCode = tokenizer.nextInt()
          switch (methodCode) {
            case 1:
              result.PaymentMethod = PaymentMethod.TC_CREDITCARD
              result.CreditCardData = new AccountCreditCardDTO()
              result.CreditCardData.CreditCardNumber = tokenizer.nextString()
              result.CreditCardData.CreditCardIssuer = CreditCardIssuer.get(tokenizer.nextString())
              result.CreditCardData.CreditCardExpDate = new Date(tokenizer.nextLong())
              if (tokenizer.nextToken() != null) {
                throw new IOException("Bad token format: Trailing data")
              }
              return result
            case 2:
              result.PaymentMethod = PaymentMethod.TC_WIRE
              result.BankAccountData = new AccountBankDetailsDTO()
              result.BankAccountData.BankABANumber = tokenizer.nextString()
              result.BankAccountData.BankAccountNumber = tokenizer.nextString()
              result.BankAccountData.BankAccountType = BankAccountType.get(tokenizer.nextString())
              result.BankAccountData.BankName = tokenizer.nextString()
              if (tokenizer.nextToken() != null) {
                throw new IOException("Bad token format: Trailing data")
              }
              return result
            default:
              throw new IOException("Unsupported payment method code " + methodCode)
          }
        default:
          throw new IOException("Unsupported token version " + version)
      }
    }finally {
      tokenizer.close()
    }
  }



}
