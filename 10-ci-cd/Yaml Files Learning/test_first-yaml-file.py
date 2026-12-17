import yaml

with open('first.yml') as f:
    data = yaml.safe_load(f)
    print(data)