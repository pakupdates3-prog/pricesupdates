import React from 'react'
import { Utensils, MapPin, Clock, CalendarCheck } from 'lucide-react'

interface MenuItem {
  name: string
  serving: string
  price: string
}

interface MenuCategory {
  title: string
  category: string
  items: MenuItem[]
}

interface RestaurantMenuSectionProps {
  restaurantName: string
  country: string
  currency: string
  spendPerPerson: string
  cuisine: string
  city: string
  branchAddress: string
  openingHours: string
  seatingFacilities: string
  reservationPolicy: string
  taxNote?: string
  menuCategories: MenuCategory[]
}

export function RestaurantMenuSection({
  restaurantName,
  country,
  currency,
  spendPerPerson,
  cuisine,
  city,
  branchAddress,
  openingHours,
  seatingFacilities,
  reservationPolicy,
  taxNote = 'Menu prices exclude applicable provincial sales tax (GST) and staff service charges; confirm the final bill with the branch before payment.',
  menuCategories = [],
}: RestaurantMenuSectionProps) {
  // Hide empty categories
  const activeCategories = menuCategories.filter(
    (c) => c.items && c.items.length > 0
  )

  return (
    <div className="space-y-6">
      {/* Complete Menu & Prices Section */}
      <section id="worldwide" className="article-section">
        <div className="flex items-center gap-2 mb-2">
          <Utensils className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
            Complete Menu &amp; Prices
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 my-3">
          <span className="rounded-md bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            Breakfast · Lunch · Dinner
          </span>
          <span className="rounded-md bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            All Available Items Listed
          </span>
          <span className="rounded-md bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            {restaurantName} · {country} · {currency}
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Every verified menu item, combo deal, and serving portion for {restaurantName} in {city}, {country}.
        </p>

        {/* Categorized Menu Tables */}
        <div className="space-y-6">
          {activeCategories.map((cat, idx) => (
            <div key={idx} className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white m-0 pb-1 border-b border-slate-200 dark:border-slate-800">
                {cat.title}
              </h3>
              <div className="table-scroll">
                <table className="prices-table">
                  <thead>
                    <tr>
                      <th scope="col" className="w-[45%]">Menu item / deal</th>
                      <th scope="col" className="w-[30%]">Serving / includes</th>
                      <th scope="col" className="w-[25%] text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cat.items.map((item, itemIdx) => (
                      <tr key={itemIdx}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td className="text-slate-600 dark:text-slate-400">{item.serving}</td>
                        <td className="text-right">
                          <strong className="text-blue-600 dark:text-blue-400">{item.price}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>

        {/* Tax Note */}
        {taxNote && (
          <p className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
            {taxNote}
          </p>
        )}
      </section>

      {/* Restaurant Details Section */}
      <section id="specifications" className="article-section">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
            Restaurant Details &amp; Visiting Information
          </h2>
        </div>

        <div className="table-scroll">
          <table className="spec-table">
            <tbody>
              <tr>
                <th scope="row">Country</th>
                <td>{country}</td>
              </tr>
              <tr>
                <th scope="row">City</th>
                <td>{city}</td>
              </tr>
              <tr>
                <th scope="row">Branch Address</th>
                <td>{branchAddress}</td>
              </tr>
              <tr>
                <th scope="row">Cuisine</th>
                <td>{cuisine}</td>
              </tr>
              <tr>
                <th scope="row">Typical Spend</th>
                <td><strong className="text-blue-600 dark:text-blue-400">{spendPerPerson}</strong> per person</td>
              </tr>
              <tr>
                <th scope="row">Opening Hours</th>
                <td>{openingHours}</td>
              </tr>
              <tr>
                <th scope="row">Menu Currency</th>
                <td>{currency}</td>
              </tr>
              <tr>
                <th scope="row">Seating Facilities</th>
                <td>{seatingFacilities}</td>
              </tr>
              <tr>
                <th scope="row">Reservation Policy</th>
                <td>{reservationPolicy}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
