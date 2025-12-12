def format_currency(amount, currency_symbol='NPR'):
    """
    Format a number as a currency string.

    Parameters:
    amount (float): The amount of money.
    currency_symbol (str): The symbol of the currency.

    Returns:
    str: Formatted currency string.
    """
    return f"{currency_symbol}{amount:,.2f}"