from setuptools import setup, find_packages

setup(
    name='crm-docs-plugins',
    version='0.1.0',
    description='Custom MkDocs plugins for CRM Report Tool documentation',
    packages=find_packages(),
    install_requires=[
        'mkdocs>=1.5.0',
        'cmarkgfm>=0.8.0',
    ],
    entry_points={
        'mkdocs.plugins': [
            'sourcepos = plugins.sourcepos:SourcePosPlugin',
        ]
    },
    python_requires='>=3.8',
)