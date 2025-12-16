"""
Create default groups for the system.
    executed via python manage.py setup_groups 
    or,
    uv run manage.py setup_groups

"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group


def create_default_groups():
        """
        Create default groups for the system.
        TIP TO ADMIN
        ------------------------------------------------------------------------------------------------
        MANAGER (Read + Approve Access):

        All view permissions
        All change permissions (includes approval updates)
        All delete permissions
        view_report permission

        ACCOUNTANT (Moderate Access):

        add_transaction, view_transaction, change_transaction
        add_account, view_account, change_account
        add_bill, view_bill, change_bill
        add_invoice, view_invoice, change_invoice
        add_paymentdetails, view_paymentdetails, change_paymentdetails
        view_activitylog (read-only monitoring)
        ------------------------------------------------------------------------------------------------

        Neither role should have:

        Permissions on Alert, ActivityLog changes/deletes (system-generated)
        User/Group management (keep that for superusers)

        """
        Group.objects.get_or_create(name='MANAGER')
        Group.objects.get_or_create(name='ACCOUNTANT')


class Command(BaseCommand):
    def handle(self, *args, **options):
        create_default_groups()
        self.stdout.write("""
        ------------------------------------------------------------------------------------------------
        Groups created successfully
        ---------------------------------------
        TIP TO ADMIN:
        ** DON'T FORGET TO ADD THE PERMISSIONS TO THE GROUPS IN THE ADMIN PANEL **
        Go to the admin panel -> Roles to view the groups

        STRUCTURE:
        ---------------------------------------
        MANAGER role should have all view permissions
        MANAGER role should have all change permissions (includes approval updates)
        MANAGER role should have all delete permissions
        MANAGER role should have view_report permission
        ----------------------------------------
        ACCOUNTANT role should have add_transaction, view_transaction, change_transaction
        ACCOUNTANT role should have add_account, view_account, change_account
        ACCOUNTANT role should have add_bill, view_bill, change_bill
        ACCOUNTANT role should have add_invoice, view_invoice, change_invoice
        ACCOUNTANT role should have add_paymentdetails, view_paymentdetails, change_paymentdetails
        ACCOUNTANT role should have view_activitylog (read-only monitoring)
        ------------------------------------------------------------------------------------------------

        
        Neither role should have:

        Permissions on Alert, ActivityLog changes/deletes (system-generated)
        User/Group management (keep that for superusers)

        ------------------------------------------------------------------------------------------------
        """)
       