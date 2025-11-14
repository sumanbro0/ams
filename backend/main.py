import os

dirs = ['account', 'billing', 'transaction', 'security']

for dir_name in dirs:
    os.makedirs(dir_name, exist_ok=True)
    
    # Create api.py if it doesn't exist
    api_path = f'{dir_name}/api.py'
    if not os.path.exists(api_path):
        with open(api_path, 'w') as f:
            f.write('from ninja import Router\n\n')
            f.write(f'{dir_name}_router = Router()\n\n')
            f.write('# API endpoints\n')
    
    # Create schema.py if it doesn't exist
    schema_path = f'{dir_name}/schema.py'
    if not os.path.exists(schema_path):
        with open(schema_path, 'w') as f:
            f.write('from ninja import Schema\n\n')
            f.write('# Schemas\n')