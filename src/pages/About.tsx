import { Target, Eye, Award, Users } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About A.U.G HOMES</h1>
          <p className="text-lg text-primary-foreground/90 max-w-2xl">
            Your trusted real estate partner in Jos North LGA, Plateau State
          </p>
        </div>
      </div>

      {/* Our Story */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-center">Our Story</h2>
            <div className="prose prose-lg max-w-none text-muted-foreground">
              <p className="mb-4">
                A.U.G HOMES was founded with a simple yet powerful vision: to transform the real estate landscape 
                in Jos North Local Government Area by connecting property seekers with their dream homes through 
                a seamless, transparent, and trustworthy platform.
              </p>
              <p className="mb-4">
                Understanding the unique needs of the Jos North community, we've built a comprehensive platform 
                that serves as a bridge between property owners, real estate agents, and prospective buyers or 
                tenants. Our deep knowledge of the local market, combined with cutting-edge technology, ensures 
                that every transaction is smooth and satisfactory.
              </p>
              <p>
                Whether you're looking for your first home, searching for an investment opportunity, or seeking 
                to list your property, A.U.G HOMES provides the tools, expertise, and support you need to make 
                informed decisions in the Jos North real estate market.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="bg-card p-8 rounded-lg border border-border">
              <div className="w-16 h-16 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-muted-foreground">
                To provide the most comprehensive, reliable, and user-friendly real estate platform 
                in Jos North LGA, empowering individuals and families to find their perfect properties 
                while maintaining the highest standards of integrity and customer service.
              </p>
            </div>

            <div className="bg-card p-8 rounded-lg border border-border">
              <div className="w-16 h-16 mb-6 rounded-full bg-secondary/10 flex items-center justify-center">
                <Eye className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-muted-foreground">
                To become the leading real estate platform in Plateau State and beyond, recognized 
                for revolutionizing property transactions through innovation, transparency, and 
                exceptional service delivery to all stakeholders in the real estate ecosystem.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <h2 className="text-3xl font-bold mb-12 text-center">Our Core Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Award className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Excellence</h3>
              <p className="text-muted-foreground">
                We strive for excellence in every aspect of our service, from property verification 
                to customer support, ensuring the highest quality experience.
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-secondary/10 flex items-center justify-center">
                <Users className="h-10 w-10 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Trust</h3>
              <p className="text-muted-foreground">
                Building and maintaining trust with our clients is paramount. We ensure transparency 
                in all transactions and verify every property listing.
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                <Target className="h-10 w-10 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Innovation</h3>
              <p className="text-muted-foreground">
                We continuously innovate our platform to provide cutting-edge features that make 
                property search and transactions easier and more efficient.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Jos North */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Why Jos North?</h2>
            <p className="text-lg text-primary-foreground/90 mb-8">
              Jos North Local Government Area is the vibrant heart of Plateau State, offering a unique 
              blend of urban development and natural beauty. With its pleasant climate, growing economy, 
              and strategic location, Jos North presents excellent opportunities for both residential 
              living and property investment.
            </p>
            <p className="text-lg text-primary-foreground/90">
              Our exclusive focus on Jos North allows us to provide unparalleled local market expertise, 
              ensuring you get the best value whether you're buying, selling, or renting property in this 
              dynamic region.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
